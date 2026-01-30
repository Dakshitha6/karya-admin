export const getSeverityByStage = (status?: string) => {
  switch (status) {
    case 'notInitiated':
      return 'danger';
    case 'attempt1':
    case 'attempt2':
    case 'attempt3':
      return 'warning';
    case 'detailsCollected':
      return 'secondary';
    case 'resumeCreated':
      return 'info';
    case 'mailSent':
      return 'success';

    default:
      return 'secondary';
  }
};

export const getSeverityByStatus = (status?: string) => {
  switch (status) {
    case 'open':
      return 'info';
    case 'completed':
      return 'success';
    case 'cancelled':
      return 'danger';

    default:
      return 'secondary';
  }
};
