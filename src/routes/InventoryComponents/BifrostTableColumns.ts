import { sharedMessages } from '../../i18n/sharedMessages';
const ImageColumn = {
  title: sharedMessages.bootcImageName,
  colSpan: 8,
  ref: 'image',
};

const HashCommitsColumn = {
  title: sharedMessages.hashCommits,
  colSpan: 2,
  ref: 'hashCommitCount',
};

const SystemsColumn = {
  title: sharedMessages.systems,
  colSpan: 2,
  ref: 'systemCount',
  classname: 'ins-c-inventory__bootc-systems-count-cell',
};

const HashCommitColumn = {
  title: sharedMessages.hashCommit,
  colSpan: 2,
  ref: 'image_digest',
};

const HashSystemColumn = {
  title: '',
  colSpan: 10,
  ref: 'hashSystemCount',
  classname: 'ins-c-inventory__bootc-systems-count-cell',
};

export const imageTableColumns = [
  ImageColumn,
  HashCommitsColumn,
  SystemsColumn,
];

export const hashTableColumns = [HashCommitColumn, HashSystemColumn];
