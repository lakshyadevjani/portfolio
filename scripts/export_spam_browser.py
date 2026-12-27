"""Run with Spam-Detection-Review-Lab's pinned Python environment.
Usage: python scripts/export_spam_browser.py /path/to/spam-lab
Rebuilds browser-readable numeric parameters and fictional parity fixtures. No pickles.
"""
import json, math, sys
from pathlib import Path
sys.path.insert(0,str(Path(sys.argv[1]).resolve()))
from model import SpamLab, MODELS
from dataset import challenge_records

lab=SpamLab()
out=Path(__file__).resolve().parents[1]/'src/labs/data'
def dump(name, obj):
    (out/name).write_text(json.dumps(obj,separators=(',',':'),ensure_ascii=True,allow_nan=False)+'\n')
def vector(x): return [round(float(v),12) for v in x]
vecs=[]
for name,v in lab.vectorizer.transformer_list:
    vecs.append({'kind':name,'terms':[t for t,_ in sorted(v.vocabulary_.items(),key=lambda kv:kv[1])],'idf':vector(v.idf_)})
dump('spam-vectorizers.json',vecs)
nb=lab.models['naive_bayes'];svm=lab.models['svm'];lr=lab.models['logistic_regression']
dump('spam-linear.json',{'weights':vector(lab.weights),'threshold':lab.threshold,
    'nb':vector(nb.feature_log_prob_[1]-nb.feature_log_prob_[0]),
    'svm':{'w':vector(svm.coef_[0]),'b':float(svm.intercept_[0])},
    'lr':{'w':vector(lr.coef_[0]),'b':float(lr.intercept_[0])}})
forest=[]
for est in lab.models['random_forest'].estimators_:
    t=est.tree_
    forest.append([[int(t.feature[i]),float(t.threshold[i]),int(t.children_left[i]),int(t.children_right[i]),float(t.value[i,0,1]/t.value[i,0].sum())] for i in range(t.node_count)])
dump('spam-forest.json',forest)
booster=lab.models['xgb'].get_booster()
conf=json.loads(booster.save_config())['learner']['learner_model_param']['base_score']
base=float(conf.strip('[]'))
def compact(node):
    if 'leaf' in node:return float(node['leaf'])
    children={c['nodeid']:c for c in node['children']}
    return [int(node['split'][1:]),float(node['split_condition']),int(node['missing']==node['yes']),compact(children[node['yes']]),compact(children[node['no']])]
dump('spam-xgb.json',{'base':math.log(base/(1-base)),'trees':[compact(json.loads(s)) for s in booster.get_dump(dump_format='json')]})
rows=[r for r in [*lab.records,*challenge_records()] if r.text.isascii()]
results=lab.score_many([r.text for r in rows])
dump('spam-parity.json',[{'text':r.text,'votes':[int(x['vote']) for x in s['votes']],'score':s['score']} for r,s in zip(rows,results)])
print('Exported all five trained classifiers and',len(rows),'fictional ASCII parity cases.')
