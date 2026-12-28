import { useIntl } from 'react-intl';
import { registrationMessages as messages } from '../../messages';
import React from 'react';
import PropTypes from 'prop-types';
import { Content, ContentVariants } from '@patternfly/react-core';
import RegAssistCodeBlock from '../RegAssistCodeBlock/RegAssistCodeBlock';
import * as constants from '../../constants';
import ViewInventoryStep from './ViewInventoryStep';
import { useLightspeedFeatureFlag } from '../../Utilities/Hooks';

const RHEL9RegContent = ({ orgId, selectedKey, setStep }) => {
  const intl = useIntl();
  const platformName = useLightspeedFeatureFlag();
  const platform =
    platformName === 'Lightspeed' ? 'Red Hat Lightspeed' : 'Insights';

  return (
    <Content>
      <Content component="ul" isPlainList>
        <Content component="li">
          <span>{intl.formatMessage(messages.contentRunCommands)}</span>
        </Content>
      </Content>
      <Content component={ContentVariants.ol}>
        <Content component="li">
          <span>
            {intl.formatMessage(messages[`connectTo${platformName}`])}
          </span>
          <br />
          <span>
            {intl.formatMessage(messages.rhel9Remediations, { platform })}
          </span>
          <RegAssistCodeBlock
            code={constants.rhcConnect(selectedKey, orgId)}
            setStep={setStep}
          />
          <RegAssistCodeBlock
            code={constants.installWorkerPlaybook}
            setStep={setStep}
          />
        </Content>
        <Content component="li">
          <ViewInventoryStep />
        </Content>
      </Content>
    </Content>
  );
};

RHEL9RegContent.propTypes = {
  orgId: PropTypes.string,
  selectedKey: PropTypes.string,
  setStep: PropTypes.func,
};

export default RHEL9RegContent;
