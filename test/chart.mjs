import {strict as assert} from 'node:assert'
import {chart} from '../src/astro.js'
const place=['Lucknow',26.85503908,80.91499874,'Asia/Kolkata']
const result=chart('1990-04-15','10:20',place)
// Independent Swiss Ephemeris Lahiri reference, 04:50 UTC
const expected=[1.23973,236.59215,20.53194,315.50593,301.99579,70.78037,271.29516,74.57475]
;[...result.pos,result.rising].forEach((x,i)=>assert(Math.abs(x-expected[i])<.01))
assert.equal(result.start,2)
assert.ok(result.links.some(([a,b,d])=>a===0&&b===1&&d===120))
assert.equal(chart('2099-01-01','12:00',place),null)
const ny=['New York',40.71,-74,'America/New_York']
assert.equal(chart('2024-03-10','02:15',ny),null)
assert.equal(chart('2024-11-03','01:30',ny),null)
