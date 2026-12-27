import {Link} from 'react-router-dom';
import {getProjectDemo} from '../data/projectDemos';
export default function ProjectDemoLink({projectId,className}){
 const demo=getProjectDemo(projectId);
 if(!demo)return null;
 return demo.external?<a className={className} href={demo.href} target="_blank" rel="noreferrer">{demo.label} ↗</a>:<Link className={className} to={demo.href}>{demo.label} ↗</Link>;
}
