export type BuildInfo={schema:number;id:string;branch:string;commit:string;sourceHash:string;base:string;dirty:boolean;includesPR6:boolean|null;pr6Base:string;builtAt?:string};
export function sourceInfo(cwd?:string,base?:string):BuildInfo;
export function sameBuild(a:unknown,b:unknown):boolean;
export function readBuild(cwd?:string):BuildInfo|null;
export const PR6:string;
