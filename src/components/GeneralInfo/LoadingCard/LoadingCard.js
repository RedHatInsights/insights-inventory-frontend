import React, { useEffect, useRef, useState } from 'react';
import { useIntl } from 'react-intl';
import PropTypes from 'prop-types';
import {
  Card,
  CardBody,
  CardExpandableContent,
  CardHeader,
  CardTitle,
  Stack,
  StackItem,
  DescriptionList,
  DescriptionListGroup,
  DescriptionListTerm,
  DescriptionListDescription,
} from '@patternfly/react-core';
import {
  Skeleton,
  SkeletonSize,
} from '@redhat-cloud-services/frontend-components/Skeleton';
import { Link, useLocation } from 'react-router-dom';
import InsightsLink from '@redhat-cloud-services/frontend-components/InsightsLink';
import { generalInfoMessages } from '../messages';

const valueToText = (value, singular, plural, countMessage, intl) => {
  if (typeof value === 'number' && countMessage) {
    return intl.formatMessage(countMessage, { count: value });
  }

  if ((value || value === 0) && singular) {
    return value === 1
      ? `1 ${singular}`
      : `${value} ${plural || `${singular}s`}`;
  }

  if (value === 0) {
    return intl.formatMessage(generalInfoMessages.none);
  }

  return value || intl.formatMessage(generalInfoMessages.notAvailable);
};

export const Clickable = ({
  value,
  target,
  plural,
  singular,
  countMessage,
  onClick,
  workload,
  title,
}) => {
  const intl = useIntl();
  const location = useLocation();
  // const { modalId } = useParams(); is causing regression when using LoadingCard derived components in Federated mode
  const modalId = location.pathname.split('/').pop();
  const onClickRef = useRef(onClick);
  onClickRef.current = onClick;

  useEffect(() => {
    if (target === modalId) {
      onClickRef.current({ value, target });
    }
  }, [modalId, target, value]);

  if (target?.[0] === '/') {
    return (
      <InsightsLink to={target} app="inventory">
        {workload
          ? title
          : valueToText(value, singular, plural, countMessage, intl)}
      </InsightsLink>
    );
  }

  return (
    <Link
      to={{
        ...location,
        pathname: `${location.pathname}/${target}`,
      }}
    >
      {workload
        ? title
        : valueToText(value, singular, plural, countMessage, intl)}
    </Link>
  );
};

Clickable.propTypes = {
  value: PropTypes.node,
  target: PropTypes.string,
  onClick: PropTypes.func,
  plural: PropTypes.string,
  singular: PropTypes.string,
  countMessage: PropTypes.object,
  title: PropTypes.string,
  workload: PropTypes.string,
};

const LoadingCard = ({
  title,
  isLoading = true,
  items = [],
  cardId = 'system-properties-card',
  children,
  columnModifier: columnModifierProp,
}) => {
  const intl = useIntl();
  const [isExpanded, setIsExpanded] = useState(true);
  const columnMod = columnModifierProp ?? '2Col';
  return (
    <Card ouiaId={`${cardId}`} isExpanded={isExpanded}>
      <CardHeader onExpand={() => setIsExpanded((prev) => !prev)}>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardExpandableContent>
        <CardBody>
          <Stack hasGutter>
            <StackItem isFilled>
              {items.length ? (
                <DescriptionList
                  data-ouia-component-id={`${title} title`}
                  aria-label={`${title} title`}
                  isHorizontal={false}
                  isAutoFit={false}
                  columnModifier={{
                    default: columnMod,
                  }}
                >
                  {items.map(
                    (
                      {
                        onClick,
                        value,
                        target,
                        plural,
                        singular,
                        countMessage,
                        size,
                        title: itemTitle,
                        customClass,
                      },
                      key,
                    ) => {
                      const title =
                        typeof itemTitle === 'string'
                          ? itemTitle
                          : itemTitle?.props?.title;
                      return (
                        <DescriptionListGroup key={key}>
                          <DescriptionListTerm>{itemTitle}</DescriptionListTerm>
                          <DescriptionListDescription
                            className={customClass}
                            data-ouia-component-id={`${title} value`}
                            aria-label={`${title} value`}
                          >
                            {isLoading && (
                              <Skeleton size={size || SkeletonSize.sm} />
                            )}
                            {!isLoading &&
                              ((onClick || target?.[0] === '/') && value ? (
                                <div>
                                  <Clickable
                                    onClick={onClick}
                                    value={value}
                                    target={target}
                                    plural={plural}
                                    singular={singular}
                                    countMessage={countMessage}
                                  />
                                </div>
                              ) : (
                                valueToText(
                                  value,
                                  singular,
                                  plural,
                                  countMessage,
                                  intl,
                                )
                              ))}
                          </DescriptionListDescription>
                        </DescriptionListGroup>
                      );
                    },
                  )}
                </DescriptionList>
              ) : null}
              {children}
            </StackItem>
          </Stack>
        </CardBody>
      </CardExpandableContent>
    </Card>
  );
};

/* eslint-disable jsdoc/check-line-alignment -- alignment varies by JSDoc parser */
/**
 * Default column layout: 1 column when items.length < 4, else 2 columns.
 * Use when passing columnModifier to LoadingCard.
 *
 * @param {Array} items The items array passed to LoadingCard
 * @returns {'1Col'|'2Col'} Column modifier value
 */
/* eslint-enable jsdoc/check-line-alignment */
export const getDefaultColumnModifier = (items) =>
  (items?.length ?? 0) < 4 ? '1Col' : '2Col';

LoadingCard.propTypes = {
  title: PropTypes.node.isRequired,
  isLoading: PropTypes.bool,
  cardId: PropTypes.string,
  /** Column layout: '1Col' or '2Col'. If omitted, defaults to '2Col'. Use getDefaultColumnModifier(items) for default behavior. */
  columnModifier: PropTypes.oneOf(['1Col', '2Col']),
  items: PropTypes.arrayOf(
    PropTypes.shape({
      title: PropTypes.node,
      value: PropTypes.node,
      onClick: PropTypes.func,
      size: PropTypes.oneOf(Object.values(SkeletonSize)),
      plural: PropTypes.string,
      singular: PropTypes.string,
      countMessage: PropTypes.object,
      customClass: PropTypes.string,
    }),
  ),
  children: PropTypes.node,
};

export default LoadingCard;
