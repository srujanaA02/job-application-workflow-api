const {
  Application,
  ApplicationHistory,
  User,
  Job,
  Company,
  sequelize
} = require('../models');

const { sendStageUpdateNotification } = require('./emailService');

// ===============================
// VALID WORKFLOW TRANSITIONS
// ===============================
const VALID_TRANSITIONS = {
  Applied: ['Screening', 'Rejected'],
  Screening: ['Interview', 'Rejected'],
  Interview: ['Offer', 'Rejected'],
  Offer: ['Hired', 'Rejected'],
  Hired: [],
  Rejected: []
};

/**
 * Check whether a stage transition is valid
 */
const isValidTransition = (currentStage, newStage) => {
  if (newStage === 'Rejected') {
    return true;
  }

  return (
    VALID_TRANSITIONS[currentStage] &&
    VALID_TRANSITIONS[currentStage].includes(newStage)
  );
};

/**
 * Update application stage with FULL TRANSACTION SAFETY
 * - Prevents invalid transitions
 * - Ensures atomic update + audit log creation
 * - Sends email notification AFTER commit
 */
const updateApplicationStage = async (applicationId, newStage, changedById) => {
  const transaction = await sequelize.transaction();

  try {
    // Fetch application with relations
    const application = await Application.findByPk(applicationId, {
      include: [
        {
          model: Job,
          include: [{ model: Company }]
        },
        {
          model: User,
          as: 'candidate'
        }
      ],
      transaction
    });

    if (!application) {
      throw new Error('Application not found');
    }

    // Validate workflow transition
    if (!isValidTransition(application.stage, newStage)) {
      throw new Error(
        `Invalid stage transition from ${application.stage} to ${newStage}`
      );
    }

    const previousStage = application.stage;

    // 1️⃣ Update application stage
    application.stage = newStage;
    await application.save({ transaction });

    // 2️⃣ Create audit history
    const historyRecord = await ApplicationHistory.create(
      {
        applicationId,
        previousStage,
        newStage,
        changedById
      },
      { transaction }
    );

    // 3️⃣ Commit transaction
    await transaction.commit();

    // 4️⃣ Send email notification (outside transaction)
    if (application.candidate && application.candidate.email) {
      await sendStageUpdateNotification(
        application.candidate.email,
        application.Job.title,
        newStage,
        application.Job.Company.name
      );
    }

    return {
      application,
      historyRecord
    };

  } catch (error) {
    await transaction.rollback();
    throw error;
  }
};

/**
 * Get allowed next stages for UI / validation
 */
const getValidNextStages = (currentStage) => {
  if (!VALID_TRANSITIONS[currentStage]) {
    return [];
  }

  const stages = [...VALID_TRANSITIONS[currentStage]];

  if (!stages.includes('Rejected')) {
    stages.push('Rejected');
  }

  return stages;
};

module.exports = {
  isValidTransition,
  updateApplicationStage,
  getValidNextStages
};
