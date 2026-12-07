/* eslint-disable react/forbid-prop-types */
import React from 'react';
import PropTypes from 'prop-types';
import { Button } from '@openedx/paragon';
import { faPencilAlt } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import classNames from 'classnames';

const CustomEditableSelectFieldDisplay = ({
  label,
  isEditable,
  handleEdit,
  intl,
  messages,
  value,
  isGrayedOut,
  renderValue,
  renderConfirmationMessage,
  helpText,
}) => (
  <div className="custom-editable-select-field">
    <div className="custom-field-header">
      <h6 aria-level="3" className="form-group-label">{label}</h6>
      {isEditable ? (
        <div className="custom-editable-select-field-button">
          <Button
            variant="outline-primary"
            size="sm"
            onClick={handleEdit}
            data-testid="editable-field-edit"
            data-clicked="edit"
          >
            <FontAwesomeIcon className="mr-1" icon={faPencilAlt} aria-hidden="true" />
            {intl.formatMessage(messages['account.settings.editable.field.action.edit'])}
          </Button>
        </div>
      ) : null}
    </div>
    <div className="form-group-container">
      <p data-hj-suppress className={`form-group-value form-group-value-text ${classNames('text-truncate', { 'grayed-out': isGrayedOut })}`}>
        {renderValue(value)}
      </p>
      <p className="form-group-help-text">
        {renderConfirmationMessage() || helpText}
      </p>
    </div>
  </div>
);

CustomEditableSelectFieldDisplay.propTypes = {
  label: PropTypes.oneOfType([PropTypes.string, PropTypes.number, PropTypes.node]),
  isEditable: PropTypes.bool,
  handleEdit: PropTypes.func,
  intl: PropTypes.shape({
    formatMessage: PropTypes.func.isRequired,
  }).isRequired,
  messages: PropTypes.object,
  value: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  isGrayedOut: PropTypes.bool,
  renderValue: PropTypes.func,
  renderConfirmationMessage: PropTypes.func,
  helpText: PropTypes.node,
};

CustomEditableSelectFieldDisplay.defaultProps = {
  label: undefined,
  isEditable: true,
  handleEdit: () => {},
  messages: {},
  value: undefined,
  isGrayedOut: false,
  renderValue: () => null,
  renderConfirmationMessage: () => null,
  helpText: undefined,
};

export default CustomEditableSelectFieldDisplay;
