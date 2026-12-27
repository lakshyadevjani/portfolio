// Every action is deliberately mapped to exactly one project. No fallback to SIEM.
export const projectDemos=Object.freeze({
 'dpdp-compliance-checker':{label:'Open hosted demo (sign-in required)',href:'https://dpdp-compliance-checker.onrender.com/',external:true},
 'siem-security-monitoring':{label:'Open hosted SIEM dashboard',href:'https://lakshya-siem-lab.onrender.com/',external:true},
 'jessy-ai-assistant':{label:'Open hosted healthcare assistant',href:'https://lakshya-jessy-health.onrender.com/',external:true},
 'rsa-encryption-app':{label:'Open hosted encryption lab',href:'https://lakshya-rsa-crypto.onrender.com/',external:true},
 'threat-detection-dashboard':{label:'Open hosted threat dashboard',href:'https://lakshya-threat-detection.onrender.com/',external:true},
 'financial-fraud-detection':{label:'Open hosted fraud review',href:'https://lakshya-fraud-review.onrender.com/',external:true},
 'digital-twin-water-pipeline':{label:'Open hosted wheat field monitor',href:'https://lakshya-wheat-twin.onrender.com/',external:true},
 'calmsense-iot-stress-checker':{label:'Open hosted CalmSense signal lab',href:'https://lakshya-calmsense.onrender.com/demo',external:true},
 'ai-spam-detection':{label:'Open hosted message review',href:'https://lakshya-spam-review.onrender.com/',external:true},
 'human-in-the-loop-ai-supervisor':{label:'Open hosted supervisor workflow',href:'https://lakshya-ai-supervisor.onrender.com/',external:true},
 'vulnscan-dependency-scanner':{label:'Open hosted dependency scanner',href:'https://lakshya-vulnscan.onrender.com/',external:true},
 'lakshyaos-portfolio':{label:'Launch LakshyaOS workspace',href:'/workspace'}
});
export function getProjectDemo(id){return Object.hasOwn(projectDemos,id)?projectDemos[id]:null;}
