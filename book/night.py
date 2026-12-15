"""Screen colours for the optional night edition. Keep all geometry identical."""
# A colour sometimes marks text in one place and a panel in another.
# Each value is paired as (type and rules, large surfaces).
def inks(i,d,t,r,g,c,p,w,m,l,a,b,h,o,blue,slate):
 values={
  i:('#f6f5fb','#332e43'),d:('#0c0c11','#0c0c11'),
  t:('#c8fa62','#385c2a'),r:('#c5a5ff','#6835ad'),
  g:('#cefc53','#6f5221'),c:('#ffedc5','#393026'),
  p:('#f8f6ff','#141419'),w:('#fffefa','#27262e'),
  m:('#c8c6cf','#868494'),l:('#514e5e','#514e5e'),
  a:('#a9a7b3','#212128'),b:('#d4efad','#233021'),
  h:('#c5b1ff','#312742'),o:('#ffc389','#874518'),
  blue:('#9fc9ff','#325a86'),slate:('#d5e5fb','#1d2b42'),
  '#fef4d9':('#ffedbf','#3b3125'),'#e1eee6':('#d0f7ef','#173b3b'),
  '#d9d4c6':('#486375','#354f61'),'#e1ddce':('#678597','#0c1a21'),
  '#e7e5d9':('#9db0bb','#203c4a'),'#c7c5b8':('#617a85','#617a85'),
  '#faedcd':('#ffebc5','#112533'),'#eed298':('#593b32','#593b32'),
  '#acbdb4':('#77939e','#425c69'),'#426272':('#77939e','#77939e'),
  '#a9c5b9':('#71938d','#71938d')
 }
 return {k:v[0] for k,v in values.items()},{k:v[1] for k,v in values.items()}
