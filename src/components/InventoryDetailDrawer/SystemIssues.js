import React, { useEffect } from 'react';
import { defineMessages, useIntl } from 'react-intl';
import PropTypes from 'prop-types';
import { useDispatch, useSelector } from 'react-redux';
import {
  getAdvisorData,
  getComplianceData,
  getPatchData,
  getVulnData,
} from '../../store/actions';
import {
  Level,
  LevelItem,
  Stack,
  StackItem,
  Title,
} from '@patternfly/react-core';
import {
  Skeleton,
  SkeletonSize,
} from '@redhat-cloud-services/frontend-components/Skeleton';
import {
  BugIcon,
  EnhancementIcon,
  SecurityIcon,
} from '@patternfly/react-icons';

const messages = defineMessages({
  title: {
    id: 'inventory.system-details.drawer.issues.title',
    defaultMessage: 'Top system issues',
  },
  applicableCves: {
    id: 'inventory.system-details.drawer.issues.applicable-cves',
    defaultMessage: 'Applicable CVEs',
  },
  criticalCves: {
    id: 'inventory.system-details.drawer.issues.critical-cves',
    defaultMessage: '{count} critical',
  },
  importantCves: {
    id: 'inventory.system-details.drawer.issues.important-cves',
    defaultMessage: '{count} important',
  },
  moderateCves: {
    id: 'inventory.system-details.drawer.issues.moderate-cves',
    defaultMessage: '{count} moderate',
  },
  lowCves: {
    id: 'inventory.system-details.drawer.issues.low-cves',
    defaultMessage: '{count} low',
  },
  applicableAdvisories: {
    id: 'inventory.system-details.drawer.issues.applicable-advisories',
    defaultMessage: 'Applicable advisories',
  },
  advisorRecommendations: {
    id: 'inventory.system-details.drawer.issues.advisor-recommendations',
    defaultMessage:
      '<critical>{count} critical</critical> recommendations in <advisor>Advisor</advisor>',
  },
  complianceThreshold: {
    id: 'inventory.system-details.drawer.issues.compliance-threshold',
    defaultMessage:
      'System above compliance threshold for <policies>{count, plural, one {# policy} other {# policies}}</policies>',
  },
});

const SystemIssues = ({ isOpened }) => {
  const intl = useIntl();
  const dispatch = useDispatch();
  const systemId = useSelector(({ entityDetails: { entity } }) => entity?.id);
  const advisor = useSelector(
    ({ entityDetails: { systemIssues } }) => systemIssues?.advisor,
  );
  const compliance = useSelector(
    ({ entityDetails: { systemIssues } }) => systemIssues?.compliance,
  );
  const cve = useSelector(
    ({ entityDetails: { systemIssues } }) => systemIssues?.cve,
  );
  const patch = useSelector(
    ({ entityDetails: { systemIssues } }) => systemIssues?.patch,
  );
  useEffect(() => {
    if (systemId && isOpened) {
      dispatch(getAdvisorData(systemId));
      dispatch(getComplianceData(systemId));
      dispatch(getPatchData(systemId));
      dispatch(getVulnData(systemId));
    }
  }, [systemId, isOpened]);

  return (
    <Stack hasGutter className="ins-c-inventory__drawer-system-issues">
      <StackItem>
        <Title headingLevel="h4" size="lg">
          {intl.formatMessage(messages.title)}
        </Title>
      </StackItem>
      <StackItem>
        <Level>
          <LevelItem>
            <Stack hasGutter>
              <StackItem className="ins-c-inventory__drawer--title">
                {intl.formatMessage(messages.applicableCves)}
              </StackItem>
              <StackItem>
                {cve?.isLoaded ? (
                  <Level hasGutter className="ins-c-inventory__drawer-cve">
                    <LevelItem className="ins-m-critical">
                      <a
                        href={`/insights/vulnerability/systems/${systemId}?impact=7`}
                      >
                        {intl.formatMessage(messages.criticalCves, {
                          count: cve?.critical?.count || 0,
                        })}
                      </a>
                    </LevelItem>
                    <LevelItem className="ins-m-important">
                      <a
                        href={`/insights/vulnerability/systems/${systemId}?impact=5`}
                      >
                        {intl.formatMessage(messages.importantCves, {
                          count: cve?.important?.count || 0,
                        })}
                      </a>
                    </LevelItem>
                    <LevelItem className="ins-m-moderate">
                      <a
                        href={`/insights/vulnerability/systems/${systemId}?impact=4`}
                      >
                        {intl.formatMessage(messages.moderateCves, {
                          count: cve?.moderate?.count || 0,
                        })}
                      </a>
                    </LevelItem>
                    <LevelItem className="ins-m-low">
                      <a
                        href={`/insights/vulnerability/systems/${systemId}?impact=2`}
                      >
                        {intl.formatMessage(messages.lowCves, {
                          count: cve?.low?.count || 0,
                        })}
                      </a>
                    </LevelItem>
                  </Level>
                ) : (
                  <Skeleton size={SkeletonSize.md} />
                )}
              </StackItem>
            </Stack>
          </LevelItem>
          <LevelItem>
            <Stack hasGutter>
              <StackItem className="ins-c-inventory__drawer--title">
                {intl.formatMessage(messages.applicableAdvisories)}
              </StackItem>
              <StackItem>
                {patch?.isLoaded ? (
                  <Level hasGutter className="ins-c-inventory__drawer-patch">
                    <LevelItem>
                      <a
                        href={`/insights/patch/systems/${systemId}/?advisory_type=2`}
                      >
                        <BugIcon /> {patch?.bug?.count}
                      </a>
                    </LevelItem>
                    <LevelItem className="ins-m-moderate">
                      <a
                        href={`/insights/patch/systems/${systemId}/?advisory_type=3`}
                      >
                        <SecurityIcon /> {patch?.security?.count}
                      </a>
                    </LevelItem>
                    <LevelItem>
                      <a
                        href={`/insights/patch/systems/${systemId}/?advisory_type=1`}
                      >
                        <EnhancementIcon /> {patch?.enhancement?.count}
                      </a>
                    </LevelItem>
                  </Level>
                ) : (
                  <Skeleton size={SkeletonSize.md} />
                )}
              </StackItem>
            </Stack>
          </LevelItem>
        </Level>
      </StackItem>
      <StackItem>
        {advisor?.isLoaded ? (
          <span>
            {intl.formatMessage(messages.advisorRecommendations, {
              count: advisor?.criticalCount?.length || 0,
              critical: (chunks) => (
                <span className="ins-m-critical">{chunks}</span>
              ),
              advisor: (chunks) => (
                <a href={`./insights/advisor/systems/${systemId}`}>{chunks}</a>
              ),
            })}
          </span>
        ) : (
          <Skeleton size={SkeletonSize.md} />
        )}
      </StackItem>
      {compliance?.isLoaded ? (
        compliance?.profiles && (
          <span>
            {intl.formatMessage(messages.complianceThreshold, {
              count: compliance.profiles.length,
              policies: (chunks) => (
                <a href="./insights/compliance/reports/">{chunks}</a>
              ),
            })}
          </span>
        )
      ) : (
        <Skeleton size={SkeletonSize.md} />
      )}
    </Stack>
  );
};

SystemIssues.propTypes = {
  isOpened: PropTypes.bool,
};

export default SystemIssues;
