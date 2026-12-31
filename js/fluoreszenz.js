// Leitz Laborlux S, Filtertabelle. Wellenlängen in nm. Beispielhafte
// Fluoreszenzfarbstoffe im Kunststoff mit gaußförmigen Spektren.
export const filter=[
  ['A',340,380,400,430,'#ac78ff'],
  ['I 2/3',450,490,510,515,'#579aff'],
  ['N 2',530,560,580,580,'#8fe668']
];
export const proben=[
  ['Blau',365,452,'#5d9bff'],
  ['Grün',478,531,'#5bf9a0'],
  ['Rot',547,610,'#ff6756']
];
export const spektrum=(l,m,s)=>Math.exp(-.5*((l-m)/s)**2);
function signalwert(i,j){
  const [,a,b,d,k]=filter[i], [,an,ab]=proben[j];
  let ein=0,aus=0,total=0;
  for(let l=300;l<=750;l++){
    if(l>=a&&l<=b&&l<d)ein+=spektrum(l,an,15);
    const y=spektrum(l,ab,18);
    total+=y;if(l>=k&&l>d)aus+=y;
  }
  return ein/(b-a+1)*aus/total;
}
const signale=filter.map((_,i)=>proben.map((_,j)=>signalwert(i,j)));
export const signal=(i,j)=>signale[i][j];
