// No reliance on shell glob expansion on Windows.
import {spawnSync} from 'node:child_process'
import {readdirSync} from 'node:fs'
const tests=readdirSync('.').filter(name=>/(?:6[3-9]|7[0-9]|8[0-9]|9[0-9]|100)_test\.mjs$/.test(name)).sort()
if(!tests.length)throw new Error('Run from the workspace root.')
const result=spawnSync(process.execPath,['--test','--test-concurrency=1',...tests],{stdio:'inherit'})
if(result.error)throw result.error
process.exitCode=result.status??1
