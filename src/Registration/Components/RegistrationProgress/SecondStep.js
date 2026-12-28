import { useIntl } from 'react-intl';
import { registrationMessages as messages } from '../../messages';
import React from 'react';
import PropTypes from 'prop-types';
import {
  Flex,
  FlexItem,
  Radio,
  Content,
  ContentVariants,
} from '@patternfly/react-core';
import { operatingSystemList } from './operatingSystemConstants';

const SecondStep = ({ operatingSystem, setOperatingSystem, setStep }) => {
  const intl = useIntl();
  const handleOperatingSystemSelect = (os) => {
    setOperatingSystem(os);
    setStep(2);
  };

  return (
    <React.Fragment>
      <Content>
        <Content component={ContentVariants.p}>
          {intl.formatMessage(messages.selectOperatingSystemHelp)}
        </Content>
        <Flex>
          {operatingSystemList.map((os) => (
            <FlexItem spacer={{ default: 'spacerMd' }} key={os.id}>
              <Radio
                isChecked={operatingSystem?.id === os.id}
                name={os.id}
                onChange={() => handleOperatingSystemSelect(os)}
                label={intl.formatMessage(os.label)}
                id={os.id}
              />
            </FlexItem>
          ))}
        </Flex>
      </Content>
    </React.Fragment>
  );
};

SecondStep.propTypes = {
  operatingSystem: PropTypes.object,
  setOperatingSystem: PropTypes.func,
  setStep: PropTypes.func,
  step: PropTypes.number,
};

export default SecondStep;
