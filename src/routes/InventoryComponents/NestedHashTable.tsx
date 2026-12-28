import { useIntl } from 'react-intl';
import { sharedMessages } from '../../i18n/sharedMessages';
import React from 'react';
import { Table, Thead, Tr, Th, Tbody } from '@patternfly/react-table';
import { hashTableColumns } from './BifrostTableColumns';
import BifrostTableRows from './BifrostTableRows';
import { ImageHash } from '../../components/InventoryViews/ImagesView/utils/getImageSummary';

interface NestedHashTableProps {
  hashes: ImageHash[];
}
export const NestedHashTable = ({ hashes }: NestedHashTableProps) => {
  const intl = useIntl();
  return (
    <Table
      aria-label={intl.formatMessage(sharedMessages.hashTable)}
      variant="compact"
    >
      <Thead>
        <Tr>
          {hashTableColumns.map((col) => {
            return (
              <Th key={col.ref} colSpan={col.colSpan}>
                {typeof col.title === 'string'
                  ? col.title
                  : intl.formatMessage(col.title)}
              </Th>
            );
          })}
        </Tr>
      </Thead>
      <Tbody>
        {hashes.map((hash) => (
          <Tr key={hash.image_digest}>
            {hashTableColumns.map((col) => (
              <BifrostTableRows
                key={`${hash.image_digest}-${col.ref}`}
                column={{
                  ...col,
                  title:
                    typeof col.title === 'string'
                      ? col.title
                      : intl.formatMessage(col.title),
                }}
                data={hash}
              />
            ))}
          </Tr>
        ))}
      </Tbody>
    </Table>
  );
};

export default NestedHashTable;
