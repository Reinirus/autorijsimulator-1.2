// Git inspection runs outside the HTTP server so side windows and downloads stay responsive.
import process from 'node:process';
import {sourceInfo} from './build-info.mjs';
process.stdout.write(JSON.stringify(sourceInfo()));
