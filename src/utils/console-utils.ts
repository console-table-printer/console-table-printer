import { wcswidth } from 'simple-wcswidth';
import { CharLengthDict } from '../models/common';

/* eslint-disable no-control-regex */
const colorRegex = /\x1b\[\d{1,3}(;\d{1,3})*m/g; // \x1b[30m \x1b[305m \x1b[38;5m

export const stripAnsi = (str: string): string => str.replace(colorRegex, '');

export const findWidthInConsole = (
  str: string,
  charLength?: CharLengthDict
): number => {
  let strLen = 0;
  let segments = [stripAnsi(str)];
  if (charLength) {
    Object.entries(charLength)
      .sort(([keyA], [keyB]) => keyB.length - keyA.length)
      .forEach(([key, value]) => {
        if (!key) {
          return;
        }
        const nextSegments: string[] = [];
        segments.forEach((segment) => {
          if (!segment.includes(key)) {
            nextSegments.push(segment);
            return;
          }
          const parts = segment.split(key);
          strLen += (parts.length - 1) * value;
          parts.forEach((part) => {
            if (part) {
              nextSegments.push(part);
            }
          });
        });
        segments = nextSegments;
      });
  }
  segments.forEach((segment) => {
    strLen += wcswidth(segment);
  });
  return strLen;
};
