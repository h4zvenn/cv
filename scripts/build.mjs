import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
function render(d){
 const profile = [
  "<!-- Generated from h4zvenn/cv: profile.json. Edit the source, not this file. -->", "",
  `<div align="center">

# ${d.name}

**${d.headline}**

Python · Web Development · Automation

${d.location}

[![Portfolio](https://img.shields.io/badge/Portfolio-24292F?style=flat-square&logo=googlechrome&logoColor=white)](${d.website})
[![GitHub](https://img.shields.io/badge/GitHub-181717?style=flat-square&logo=github&logoColor=white)](${d.github})
[![LinkedIn](https://img.shields.io/badge/LinkedIn-0A66C2?style=flat-square&logo=linkedin&logoColor=white)](${d.linkedin})
[![Email](https://img.shields.io/badge/Email-EA4335?style=flat-square&logo=gmail&logoColor=white)](https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(d.email)})
[![Telegram](https://img.shields.io/badge/Telegram-26A5E4?style=flat-square&logo=telegram&logoColor=white)](${d.telegram})
[![Resume](https://img.shields.io/badge/Resume-PDF-333333?style=flat-square)](${d.resume.replace('/blob/','/raw/')})

</div>`,
  "", "## About me", "", d.summary, "", "## Technical skills", "",
  ...[["Python","3776AB","python","white"],["JavaScript","F7DF1E","javascript","black"],["HTML5","E34F26","html5","white"],["CSS3","1572B6","css3","white"],["PowerShell","5391FE","","white"],["Git","F05032","git","white"]].filter(([name])=>d.skills.some(([,value])=>value.split(', ').includes(name==='HTML5'?'HTML':name==='CSS3'?'CSS':name))).map(([name,color,logo,ink])=>`![${name}](https://img.shields.io/badge/${name}-${color}?style=flat-square${logo?'&logo='+logo+'&logoColor='+ink:''})`),
  "", ...d.skills.filter(([name])=>name!=="Languages").map(([name,value])=>`**${name}:** ${value}`+"\n"),
  "## Selected projects", "", "Trionix is my collection of practical automation tools and technical resources.", "",
  ...d.projects.flatMap(p=>[`### ${p.name}`,"",p.description,"",...p.bullets.map(b=>`- ${b}`),"",p.stack.split(", ").map(s=>"`"+s+"`").join(" · "),"",p.url?`[${p.visibility==="Live website"?"Visit website":"Live guide"}](${p.url})${p.repository?` · [Repository](${p.repository})`:""}`:p.visibility,""]),
  d.other,"","---","","[Resume source and update instructions](https://github.com/h4zvenn/cv)",""
 ].join("\n");
 const cvReadme=["<!-- Generated from profile.json. -->","",`# ${d.name} — Resume`,"",`**${d.headline}**`,"",d.location,"",d.summary,"","[Download English CV (PDF)](./Maksym_Kuzmenko_CV.pdf) · [GitHub Profile]("+d.github+") · [LinkedIn]("+d.linkedin+") · [Website]("+d.website+")","","## Updating","", "Edit `profile.json`, then run `node scripts/build.mjs`. The script regenerates this README, the English PDF and `generated/profile-README.md`.","", "To update the GitHub profile, run `node scripts/build.mjs --profile-dir ../h4zvenn` with the profile repository checked out beside this repository. Review and commit each repository separately. No token, network request or automatic push is required.","","Run `node scripts/build.mjs --check` to verify that all generated files match the source.",""].join("\n");
 const esc=s=>Array.from(s).map(c=>{const n=c.charCodeAt(0);if(n>255)throw new Error("Unsupported PDF character "+c);return n>127?"\\"+n.toString(8).padStart(3,"0"):["\\","(",")"].includes(c)?"\\"+c:c;}).join("");
 const commands=[];let y=800;
 const text=(s,size=10,font="F1",x=45,color="0.13 0.16 0.20")=>{commands.push(`${color} rg BT /${font} ${size} Tf 1 0 0 1 ${x} ${y} Tm (${esc(s)}) Tj ET`);};
 const wrap=(s,max=91)=>{let lines=[],line="";for(const word of s.split(" ")){if(line&&line.length+word.length+1>max){lines.push(line);line=word;}else line+=(line?" ":"")+word;}if(line)lines.push(line);return lines;};
 const paragraph=(s,{max=91,x=45,size=10,lead=14}={})=>{for(const l of wrap(s,max)){text(l,size,"F1",x);y-=lead;}};
 const section=(s)=>{y-=13;text(s.toUpperCase(),10.5,"F2",45,"0.16 0.27 0.38");y-=6;commands.push("0.80 0.84 0.88 RG 0.55 w 45 "+y+" m 550 "+y+" l S");y-=15;};
 text(d.name,25,"F2");y-=24;text(d.headline,12,"F2");y-=19;text(`${d.location} | ${d.email}`,9.5);y-=14;text("github.com/h4zvenn | linkedin.com/in/h4zvenn | kuzmenko.vip",9.5);y-=4;
 section("Profile");paragraph(d.summary);
 section("Technical skills");for(const [k,v] of d.skills)paragraph(`${k}: ${v}`);
 section("Personal projects");for(const p of d.projects){text(p.name,11,"F2");y-=14;text(p.stack,9,"F1",45,"0.31 0.36 0.41");y-=14;for(const b of p.bullets){text("-",10,"F1",45);paragraph(b,{max:87,x:57,lead:13});}y-=8;}
 section("Education");text(d.education.school,10.5,"F2");y-=15;paragraph(`${d.education.program} | ${d.education.dates}`);paragraph(d.education.location);
 section("Languages");paragraph(d.languages);
 if(y<42)throw Error("PDF overflow: "+y);
 const stream=commands.join("\n")+"\n";
 const objs=["<< /Type /Catalog /Pages 2 0 R >>","<< /Type /Pages /Kids [3 0 R] /Count 1 >>","<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >>","<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>","<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>",`<< /Length ${stream.length} >>\nstream\n${stream}endstream`];
 let pdf="%PDF-1.4\n";const offsets=[0];for(let i=0;i<objs.length;i++){offsets.push(pdf.length);pdf+=`${i+1} 0 obj\n${objs[i]}\nendobj\n`;}
 const xref=pdf.length;pdf+="xref\n0 "+offsets.length+"\n0000000000 65535 f \n"+offsets.slice(1).map(o=>String(o).padStart(10,"0")+" 00000 n \n").join("")+`trailer\n<< /Size ${offsets.length} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
 return {profile,cvReadme,pdf,y};
}
const data=JSON.parse(fs.readFileSync(path.join(root,'profile.json'),'utf8'));
const out=render(data);
const files={'README.md':out.cvReadme,'Maksym_Kuzmenko_CV.pdf':out.pdf,'generated/profile-README.md':out.profile};
const args=process.argv.slice(2);
const check=args.includes('--check');
const index=args.indexOf('--profile-dir');
if(index>=0){if(!args[index+1])throw Error('Missing profile directory');const target=path.resolve(args[index+1]);if(!fs.existsSync(path.join(target,'.git'))||path.basename(target)!=='h4zvenn')throw Error('Expected checked-out h4zvenn profile repository');files[path.join(target,'README.md')]=out.profile;}
for(const [file,content] of Object.entries(files)){const p=path.resolve(root,file);if(check){if(!fs.existsSync(p)||!fs.readFileSync(p).equals(Buffer.from(content)))throw Error('Out of date: '+file);}else{fs.mkdirSync(path.dirname(p),{recursive:true});fs.writeFileSync(p,content);}}
console.log(check?'Generated files verified':'Portfolio generated');
