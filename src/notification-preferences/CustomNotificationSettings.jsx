import React from 'react';
import { useSelector } from 'react-redux';

import { getConfig } from '@edx/frontend-platform';
import { useIntl } from '@edx/frontend-platform/i18n';
import { Hyperlink } from '@openedx/paragon';

import { selectShowPreferences } from './data/selectors';
import messages from './messages';
import CustomNotificationPreferences from './CustomNotificationPreferences';
import { useFeedbackWrapper } from '../hooks';

const CustomNotificationSettings = () => {
  useFeedbackWrapper();
  const intl = useIntl();
  const showPreferences = useSelector(selectShowPreferences());

  return (
    showPreferences && (
      <div className="notification-preferences">
        <h2 className="section-heading h4 mb-3">
          {intl.formatMessage(messages.notificationHeading)}
        </h2>
        <hr className="customHr" />
        <p className="notification-section-description">
          {intl.formatMessage(messages.notificationCadenceDescription, {
            dailyTime: '17:00 UTC', weeklyTime: '17:00 UTC',
          })}
        </p>
        <p className="notification-section-description">
          {intl.formatMessage(messages.notificationPreferenceGuideBody)}
          <Hyperlink
            destination={getConfig().LEARNER_FEEDBACK_URL || getConfig().SUPPORT_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="text-decoration-underline ml-1"
          >
            {intl.formatMessage(messages.notificationPreferenceGuideLink)}
          </Hyperlink>
        </p>
        <CustomNotificationPreferences />
      </div>
    )
  );
};

export default CustomNotificationSettings;
