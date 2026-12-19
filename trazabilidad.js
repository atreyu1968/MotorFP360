function traceAudit(p,units,matrix,activities){
 if(!Array.isArray(activities))throw Error('Actividades inválidas');
 const unitMap=new Map(units.map(u=>[u.id,u])); const required=new Map(), covered=new Map(), issues=[], seen=new Set();
 for(const row of matrix.effective)for(const w of row.weights)if(w.weight>0){const key=JSON.stringify([row.id,w.name]);required.set(key,{ce:row.id,instrument:w.name,weight:w.weight});covered.set(key,[]);}
 for(const a of activities){if(!a||typeof a.id!=='string'||!a.id.trim()||seen.has(a.id)||!unitMap.has(a.unit)||typeof a.title!=='string'||!a.title.trim()||typeof a.evidence!=='string'||!a.evidence.trim()||!Array.isArray(a.ce)||!a.ce.length||new Set(a.ce).size!==a.ce.length||typeof a.evaluable!=='boolean'||!p.weights.some(w=>w.name===a.instrument))throw Error('Actividad inválida o duplicada: '+a?.id);seen.add(a.id);
 for(const ce of a.ce){if(!p.criteria.some(c=>c.id===ce)||!unitMap.get(a.unit).ce.includes(ce))throw Error('CE ajeno a unidad: '+ce);if(a.evaluable){const key=JSON.stringify([ce,a.instrument]);if(!required.has(key))issues.push({type:'peso_cero',activity:a.id,ce,instrument:a.instrument});else covered.get(key).push(a.id);}}}
 const rows=[...required].map(([key,r])=>({...r,activities:covered.get(key)}));for(const r of rows)if(!r.activities.length)issues.push({type:'sin_evidencia',ce:r.ce,instrument:r.instrument});
 return {schema:'fp360.trace/1',module:p.code,rows,issues,coverage:{covered:rows.filter(r=>r.activities.length).length,total:rows.length},status:issues.length?'revision':'cobertura_declarada',official:false};
}
