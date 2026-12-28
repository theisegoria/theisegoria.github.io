from pathlib import Path
import sys as _sys;_sys.path.insert(0,str(Path(__file__).resolve().parent))
from formula import experiment_html
import hashlib as _hashlib
# cache-busting stamps for the shared kit, from the files' contents, so a change to any of them reaches readers at once
ASSET_V={_n:_hashlib.sha1(open(__import__('os').path.join(__import__('os').path.dirname(__import__('os').path.abspath(__file__)),_n),'rb').read()).hexdigest()[:10] for _n in ('labs.css','experience.js','practice.js','app.js')}
# the site stylesheet's stamp follows the home page, which tools/bump-css.py restamps after every stylesheet edit
_m=__import__('re').search(r'isegoria\.css\?v=([0-9]+)',open(__import__('os').path.join(__import__('os').path.dirname(__import__('os').path.dirname(__import__('os').path.abspath(__file__))),'index.html'),encoding='utf-8').read())
SITE_CSS_V=_m.group(1) if _m else '20260915'
_HEART='<svg aria-hidden="true" viewBox="0 0 16 16" width="14" height="14"><path d="M8 14.2 1.9 8.4A3.6 3.6 0 0 1 8 3.6a3.6 3.6 0 0 1 6.1 4.8Z" fill="currentColor"/></svg>'
def _support(label,h,p_,btn,alt):
  return (f'<section class="support-band" aria-label="{label}"><div class="support-text"><p class="label">{label}</p><h2>{h}</h2><p>{p_}</p></div>'
          f'<div class="support-actions"><a class="btn btn-support btn-lg" href="https://ko-fi.com/bmhaire" rel="noopener">{_HEART}<span>{btn}</span></a>'
          f'<a class="support-alt" href="https://github.com/sponsors/theisegoria" rel="noopener">{alt}</a></div></section>')
SUPPORT_EN=_support('Support the encyclopedia','The encyclopedia is free, and I would like to keep it that way.','There are no ads, no paywall and no account to make. I keep adding entries, in English and Japanese. If this page has been useful to you, a contribution on Ko-fi helps me keep building it.','Support on Ko-fi','or sponsor on GitHub')
SUPPORT_JA=_support('百科事典を応援する','この百科事典は無料です。これからも無料のまま続けたいと考えています。','広告も、有料の壁も、アカウント登録もありません。項目は日本語と英語で増やし続けています。このページがお役に立てたなら、Ko-fiでご支援いただけると、作り続ける力になります。','Ko-fiで応援する','GitHub Sponsors で支援する')

def topic_v(slug):
 # stamp for the topic module and its questions, so either changing reaches readers at once
 import os
 h=_hashlib.sha1()
 for sub in ('topics','questions'):
  f=os.path.join(os.path.dirname(os.path.abspath(__file__)),sub,slug+'.js')
  if os.path.exists(f):h.update(open(f,'rb').read())
 return h.hexdigest()[:10]
import json, html, importlib.util
ROOT=Path(__file__).resolve().parents[1]
D=[]
def topic(slug,en,ja,desc,jdesc,group,prereq,jpre,source,url):
 t=dict(slug=slug,title=[en,ja],description=[desc,jdesc],group=group,prerequisite=[prereq,jpre],source=source,url=url,labs=[]);D.append(t);return t

def lab(t,id,en,ja,body,jbody,formula,example,jexample,caution,jcaution,question,jquestion,answer,janswer,params):
 t['labs'].append(dict(id=id,title=[en,ja],body=[body,jbody],formula=formula,example=[example,jexample],caution=[caution,jcaution],question=[question,jquestion],answer=[answer,janswer],params=params))
def p(key,en,ja,lo,hi,step,value):return [key,en,ja,lo,hi,step,value]
t=topic('linear-algebra','Linear algebra: the geometry of transformations','線形代数：変換の幾何',r"""Linear algebra studies maps that respect addition and scaling. Once a basis is chosen, such a map is a matrix, and the columns of the matrix are the images of the basis vectors. Everything else is a question about what the map does to space.

The determinant says by how much it multiplies volumes, and its sign says whether it turns space inside out. The kernel is what it crushes to zero and the image is what it can reach, and the rank–nullity theorem says that the dimensions of the two always add up to the dimension of the space you started from.

Eigenvectors are the directions that the map only stretches; they explain what happens when the map is repeated, and in a basis made of them the matrix becomes diagonal. When an equation \(Ax=b\) has no solution, projecting \(b\) onto the image gives the best substitute, which is least squares. The singular value decomposition says that every matrix, square or not, is a rotation, a stretch along perpendicular axes and another rotation (one of the two may include a reflection), and the sizes of the stretches measure how close the matrix is to losing rank.

The experiments change a basis, turn a cube into its image, follow an eigenvector, drop a perpendicular onto a plane, take a matrix apart by its singular values, collapse a cube along its kernel, compare one map in two bases, and watch a matrix satisfy its own characteristic equation.""",r"""線形代数は、足し算と定数倍を保つ写像を調べます。基底を1つ決めると、そのような写像は行列になり、行列の列は基底ベクトルの像です。あとはすべて、その写像が空間に何をするかという問いです。

行列式は体積を何倍にするかを、その符号は空間を裏返すかどうかを表します。核は \(0\) に潰れるもの、像は到達できるもので、階数・退化次数の定理は、この2つの次元の和が必ず元の空間の次元に等しいと述べます。

固有ベクトルは写像が伸縮するだけの方向です。写像を繰り返したときに何が起こるかを説明し、それらで作った基底では行列が対角になります。方程式 \(Ax=b\) に解がないとき、\(b\) を像に射影すると最良の代わりが得られます。これが最小二乗法です。特異値分解によれば、正方かどうかにかかわらず、どの行列も回転、直交する軸に沿った伸縮、もう1つの回転（どちらかは鏡映を含むことがあります）に分かれ、伸縮の大きさは行列が階数を失うまでの近さを測ります。

実験では、基底を変え、立方体をその像に変え、固有ベクトルをたどり、平面に垂線を下ろし、行列を特異値で分解し、立方体を核に沿って潰し、1つの写像を2つの基底で比べ、行列が自分自身の特性方程式を満たす様子を見ます。""",'foundations','Vectors and elementary algebra','ベクトルと初等代数','MIT OpenCourseWare · Linear Algebra','https://ocw.mit.edu/courses/18-06sc-linear-algebra-fall-2011/')
lab(t,'basis','1. Basis and coordinates','1. 基底と座標',
 r"""A basis of the plane is a pair of vectors \(b_1,b_2\) from which every vector can be built in exactly one way, \(v=\alpha b_1+\beta b_2\). The two numbers \(\alpha,\beta\) are the coordinates of \(v\) in that basis. Uniqueness comes from independence: if two different pairs gave the same \(v\), subtracting them would express \(0\) as a nontrivial combination, and the two basis vectors would be parallel.

Try: Make \(b_1\) twice as long and its coordinate halves, because fewer steps are needed: coordinates change in the opposite way to the basis.

Put the basis vectors side by side as the columns of a matrix \(B\). Then \(B[v]_B=v\), so \(B\) turns coordinates into the vector itself, and the inverse \(B^{-1}\) reads the coordinates off. This is the basic fact about matrices: the columns are the images of the standard basis vectors, and multiplying by a column of coordinates combines them.

In the figure the gold vector \(v=(1,1)\) stays where it is, and only the grid used to describe it changes. The dashed path walks \(\alpha\) steps along \(b_1\) and then \(\beta\) steps along \(b_2\). Push the two handles onto one line and the grid collapses, \(\det B=0\), and there is no way to reach a general vector.""",
 r"""平面の基底とは、どのベクトルも \(v=\alpha b_1+\beta b_2\) とちょうど1通りに作れる2つのベクトル \(b_1,b_2\) の組です。2つの数 \(\alpha,\beta\) を、その基底での \(v\) の座標といいます。一意性は独立性から来ます。異なる2組が同じ \(v\) を与えるなら、差をとると \(0\) が自明でない組み合わせで表され、2つの基底ベクトルは平行になってしまいます。

試す：\(b_1\) を2倍の長さにすると必要な歩数が減るので座標は半分になります。座標は基底と逆向きに変わるのです。

基底ベクトルを並べて行列 \(B\) の列とします。すると \(B[v]_B=v\) で、\(B\) は座標をベクトルそのものに変え、逆行列 \(B^{-1}\) は座標を読み取ります。これが行列の基本的な事実です。列は標準基底ベクトルの像で、座標の列を掛けるとそれらが組み合わされます。

図では金色のベクトル \(v=(1,1)\) は動かず、それを表す格子だけが変わります。破線の経路は \(b_1\) に沿って \(\alpha\) 歩、次に \(b_2\) に沿って \(\beta\) 歩進みます。2つのハンドルを1本の直線上に置くと格子が潰れて \(\det B=0\) となり、一般のベクトルには到達できません。""",
 [('Vector from coordinates','座標からベクトルへ',r"v=\alpha b_1+\beta b_2=B[v]_B"),
  ('Basis matrix','基底の行列',r"B=\begin{pmatrix}b_1&b_2\end{pmatrix}"),
  ('Coordinates','座標',r"[v]_B=B^{-1}v")],
 r"Take \(b_1=(1,0)\) and \(b_2=(0.5,1)\). To reach \(v=(1,1)\) the second coordinate must supply all of the height, so \(\beta=1\), and then \(\alpha+0.5=1\) gives \(\alpha=0.5\): \([v]_B=(0.5,1)\). With \(B=\operatorname{diag}(2,1)\) the first basis vector is twice as long and the coordinates of \((1,1)\) are \((0.5,1)\) again, for a different reason.",
 r"\(b_1=(1,0)\)、\(b_2=(0.5,1)\) とします。\(v=(1,1)\) に着くには高さをすべて第2座標でまかなうので \(\beta=1\)、すると \(\alpha+0.5=1\) から \(\alpha=0.5\) で、\([v]_B=(0.5,1)\) です。\(B=\operatorname{diag}(2,1)\) では第1基底ベクトルが2倍の長さなので、\((1,1)\) の座標はやはり \((0.5,1)\) ですが、理由は異なります。",
 r"Coordinates belong to a vector together with a basis, never to a vector alone. The same pair of numbers names different vectors in different bases, so a change of basis has to be announced.",
 r"座標はベクトルと基底の組に対して決まるもので、ベクトルだけでは決まりません。同じ2つの数でも、基底が違えば違うベクトルを表すので、基底を変えるときは明示しなければなりません。",
 r'What happens when the two columns of \(B\) become parallel?',r'\(B\) の2つの列が平行になるとどうなりますか？',
 r"The plane of combinations collapses to a line. A vector off that line has no coordinates at all, and a vector on it has infinitely many, so the pair is no longer a basis.",
 r"組み合わせの平面が1本の直線に潰れます。その直線の外のベクトルには座標がまったくなく、直線上のベクトルには無数にあるので、この組はもう基底ではありません。",
 [p('a',r'\(b_1\), horizontal',r'\(b_1\) の横成分',-2,2,.1,1),p('b',r'\(b_1\), vertical',r'\(b_1\) の縦成分',-2,2,.1,0),p('c',r'\(b_2\), horizontal',r'\(b_2\) の横成分',-2,2,.1,.5),p('d',r'\(b_2\), vertical',r'\(b_2\) の縦成分',-2,2,.1,1)])
lab(t,'det','2. Determinant, volume and eigen-directions','2. 行列式、体積、固有方向',
 r"""The columns of \(A\) are the images of the basis vectors, so \(A\) sends the unit cube to the solid spanned by \(Ae_1\), \(Ae_2\) and \(Ae_3\). The determinant is the signed volume of that solid.

Try: Slide the top vector sideways with \(p\) and \(q\) and check that the volume does not change.

It is the only function of the three columns that is linear in each, vanishes when two are equal, and gives \(1\) for the identity, and those three rules already imply \(\det(AB)=\det A\,\det B\), because both sides say how much volume is multiplied.

In the matrix used here the first two columns lie in the floor, so the volume is simply base times height, \(\det A=(ad)k\). Sliding the top vector sideways with \(p\) and \(q\) is a shear, which moves the top face without changing base or height. A negative sign means that the solid has been turned inside out, and a zero factor means that it has been flattened, so \(A\) has no inverse.

The same map can be read in another way. Switch the figure to its eigen-directions, the lines that \(A\) carries into themselves, \(Au=\lambda u\). For a triangular matrix the eigenvalues stand on the diagonal, \(\lambda=a,d,k\). Along these three lines the map only stretches, so the volume is multiplied by \(\lambda_1\lambda_2\lambda_3\), the same number again: the determinant is the product of the eigenvalues.""",
 r"""\(A\) の列は基底ベクトルの像なので、\(A\) は単位立方体を \(Ae_1\)、\(Ae_2\)、\(Ae_3\) の張る立体に移します。行列式はその立体の符号付き体積です。

試す：\(p\) と \(q\) で上のベクトルを横に動かし、体積が変わらないことを確かめてください。

3つの列の関数のうち、各列について線形で、2つの列が等しいと \(0\) になり、単位行列で \(1\) になるものは行列式だけです。この3つの規則から \(\det(AB)=\det A\,\det B\) も従います。両辺とも体積が何倍になるかを表すからです。

ここで使う行列では最初の2つの列が床の上にあるので、体積は底面積と高さの積 \(\det A=(ad)k\) です。\(p\) と \(q\) で上のベクトルを横に動かすのはせん断で、底面も高さも変えずに上の面を動かします。負の符号は立体が裏返ったことを、因子の \(0\) は立体が平らに潰れて \(A\) が逆行列をもたないことを意味します。

同じ写像を別の見方で読むこともできます。図を固有方向に切り替えてください。\(A\) がそれ自身に移す直線、\(Au=\lambda u\) です。三角行列では固有値は対角に並び、\(\lambda=a,d,k\) です。この3本の直線に沿って写像は伸縮するだけなので、体積は \(\lambda_1\lambda_2\lambda_3\) 倍になります。これも同じ数で、行列式は固有値の積です。""",
 [('Matrix','行列',r"A=\begin{pmatrix}a&c&p\\0&d&q\\0&0&k\end{pmatrix}"),
  ('Determinant','行列式',r"\det A=a\,d\,k=\lambda_1\lambda_2\lambda_3"),
  ('Volume of the image','像の体積',r"\operatorname{vol}A(C)=|\det A|\operatorname{vol}C")],
 r"With \(a=1.5\), \(d=0.7\), \(k=1.2\) the volume is \(1.5\cdot0.7\cdot1.2=1.26\), whatever \(c\), \(p\) and \(q\) are. For \(c=0.4\), \(p=-0.5\), \(q=0.4\), take \(u=(0.6,0.8,1)\): the rows give \(0.9+0.32-0.5=0.72\), \(0.56+0.4=0.96\) and \(1.2\), so \(Au=1.2\,u\). It is an eigenvector for \(\lambda=k\). For \(\operatorname{diag}(-2,1,1)\) the volume doubles and the orientation reverses.",
 r"\(a=1.5\)、\(d=0.7\)、\(k=1.2\) では、\(c\)、\(p\)、\(q\) が何であっても体積は \(1.5\cdot0.7\cdot1.2=1.26\) です。\(c=0.4\)、\(p=-0.5\)、\(q=0.4\) のとき \(u=(0.6,0.8,1)\) をとると、各行から \(0.9+0.32-0.5=0.72\)、\(0.56+0.4=0.96\)、\(1.2\) が得られ、\(Au=1.2\,u\) です。これは \(\lambda=k\) の固有ベクトルです。\(\operatorname{diag}(-2,1,1)\) では体積が2倍になり、向きが反転します。",
 r"A determinant of \(1\) preserves volume, not lengths or angles: a strong shear has determinant \(1\) and distorts the cube badly. Equal diagonal entries can leave too few eigen-directions for a basis, and a general matrix, such as a rotation, may have eigenvalues that are not real.",
 r"行列式が \(1\) でも保たれるのは体積で、長さや角度ではありません。強いせん断は行列式が \(1\) でも立方体を大きくゆがめます。対角成分が等しいと固有方向が基底を作るには足りなくなることがあり、回転のような一般の行列では固有値が実数とは限りません。",
 r'Can a shear change the shape of the cube without changing its volume?',r'せん断は体積を変えずに立方体の形を変えられますか？',
 r"Yes. With \(a=d=k=1\) every choice of \(c\), \(p\) and \(q\) gives \(\det A=1\). Each layer of the cube slides over the one below, and stacks of sliding cards keep their volume (Cavalieri's principle).",
 r"はい。\(a=d=k=1\) なら \(c\)、\(p\)、\(q\) をどう選んでも \(\det A=1\) です。立方体の各層は下の層の上を滑るだけで、カードの束をずらしても体積は変わりません（カヴァリエリの原理）。",
 [p('a',r'Diagonal entry \(a\)',r'対角成分 \(a\)',-2,2,.1,1.5),p('d',r'Diagonal entry \(d\)',r'対角成分 \(d\)',-2,2,.1,.7),p('c',r'Shear \(c\)',r'せん断 \(c\)',-2,2,.1,.4),p('p',r'Third column, \(p\)',r'第3列の \(p\)',-1.5,1.5,.1,-.5),p('q',r'Third column, \(q\)',r'第3列の \(q\)',-1.5,1.5,.1,.4),p('k',r'Height \(k\)',r'高さ \(k\)',-2,2,.1,1.2),['show','Show','表示',0,1,1,0,[['columns','列'],['eigen-directions','固有方向']]]])
lab(t,'eigen','3. Eigenvectors and iteration','3. 固有ベクトルと反復',
 r"""An eigenvector of \(A\) is a nonzero vector whose direction the map does not change: \(Av=\lambda v\), where the number \(\lambda\) is the eigenvalue. A symmetric matrix has a complete set of them, and they are perpendicular. If \(Au=\lambda u\) and \(Aw=\mu w\) with \(\lambda\ne\mu\), then \(\lambda\,u\cdot w=Au\cdot w=u\cdot Aw=\mu\,u\cdot w\), which forces \(u\cdot w=0\). That is the spectral theorem in the plane, and it gives \(A=Q\Lambda Q^{\mathsf T}\) with a rotation \(Q\).

Try: Turn the eigenbasis, change the two eigenvalues, and count the steps.

The point of the decomposition is repetition. Write \(v\) as a sum of its components along the two eigen-directions. Each application of \(A\) multiplies one component by \(\lambda_1\) and the other by \(\lambda_2\), and the two never mix, so \(A^nv\) is known at once, without multiplying matrices.

In the figure the orbit \(v,Av,A^2v,\dots\) starts away from both lines. The component with the larger \(|\lambda|\) soon dominates and the orbit turns toward that line. This is the power method, the idea behind ranking web pages and finding the main axis of a cloud of data. When both eigenvalues are smaller than \(1\) in size everything decays to the origin, and a negative one makes its component change sign at every step.""",
 r"""\(A\) の固有ベクトルとは、写像によって向きが変わらない \(0\) でないベクトルです。\(Av=\lambda v\) で、数 \(\lambda\) が固有値です。対称行列には固有ベクトルが十分にあり、しかも互いに直交します。\(Au=\lambda u\)、\(Aw=\mu w\)、\(\lambda\ne\mu\) なら \(\lambda\,u\cdot w=Au\cdot w=u\cdot Aw=\mu\,u\cdot w\) なので、\(u\cdot w=0\) でなければなりません。これが平面でのスペクトル定理で、回転 \(Q\) を使って \(A=Q\Lambda Q^{\mathsf T}\) と書けます。

試す：固有基底を回し、2つの固有値を変え、ステップ数を数えてください。

この分解の意味は繰り返しにあります。\(v\) を2つの固有方向の成分の和に書きます。\(A\) を1回掛けるごとに一方の成分は \(\lambda_1\) 倍、もう一方は \(\lambda_2\) 倍になり、互いに混ざりません。したがって \(A^nv\) は行列を掛けなくてもすぐにわかります。

図の軌道 \(v,Av,A^2v,\dots\) はどちらの直線からも離れたところから始まります。\(|\lambda|\) の大きい方の成分がすぐに支配的になり、軌道はその直線の方へ向きます。これがべき乗法で、ウェブページの順位付けや、データの集まりの主軸を見つける方法の基礎です。両方の固有値の大きさが \(1\) 未満ならすべて原点に減衰し、負の固有値の成分は毎回符号が変わります。""",
 [('Diagonal form','対角化',r"A=Q\begin{pmatrix}\lambda_1&0\\0&\lambda_2\end{pmatrix}Q^{\mathsf T}"),
  ('Repeated application','反復',r"\begin{aligned}A^nv={}&\lambda_1^n(q_1\cdot v)\,q_1\\&{}+\lambda_2^n(q_2\cdot v)\,q_2\end{aligned}")],
 r"With \(\lambda_1=1.2\), \(\lambda_2=0.5\) and the eigenbasis turned by \(30^\circ\), the starting vector \((-0.35,1)\) has components \(0.197\) and \(1.041\): it points mostly along the weaker direction. After three steps they are \(1.2^3\cdot0.197=0.340\) and \(0.5^3\cdot1.041=0.130\), and after eight \(0.847\) and \(0.004\). The ratio shrinks by the factor \(0.5/1.2\approx0.417\) at every step.",
 r"\(\lambda_1=1.2\)、\(\lambda_2=0.5\) で固有基底を \(30^\circ\) 回したとき、初めのベクトル \((-0.35,1)\) の成分は \(0.197\) と \(1.041\) で、ほとんど弱い方の方向を向いています。3ステップ後には \(1.2^3\cdot0.197=0.340\) と \(0.5^3\cdot1.041=0.130\)、8ステップ後には \(0.847\) と \(0.004\) です。比は1ステップごとに \(0.5/1.2\approx0.417\) 倍に縮みます。",
 r"This experiment uses real symmetric matrices. In general eigenvectors need not be perpendicular, there may be too few of them, and a rotation of the plane has no real ones at all. The power method also needs a starting vector with some component along the winner.",
 r"この実験は実対称行列に限っています。一般には固有ベクトルが直交するとは限らず、足りないこともあり、平面の回転には実固有ベクトルがまったくありません。またべき乗法では、勝つ方向の成分を少しでももつベクトルから始める必要があります。",
 r'If both eigenvalues have size below \(1\), where does every orbit go?',r'両方の固有値の大きさが \(1\) 未満のとき、どの軌道もどこへ向かいますか？',
 r"To the origin: both components are multiplied by numbers of size below \(1\) again and again, so both tend to \(0\). It still approaches along the direction of the larger one.",
 r"原点です。2つの成分に大きさ \(1\) 未満の数が繰り返し掛けられるので、どちらも \(0\) に近づきます。近づく向きはやはり大きい方の固有値の方向です。",
 [p('l1',r'Eigenvalue \(\lambda_1\)',r'固有値 \(\lambda_1\)',-.9,1.4,.1,1.2),p('l2',r'Eigenvalue \(\lambda_2\)',r'固有値 \(\lambda_2\)',-.9,1.4,.1,.5),p('angle','Angle of the eigenbasis (degrees)','固有基底の角度（度）',0,180,5,30),p('n',r'Steps \(n\)',r'ステップ数 \(n\)',0,8,1,3)])
lab(t,'projection','4. Least squares as projection','4. 射影としての最小二乗法',
 r"""Fit a line \(y=x_0+x_1t\) to three data points at \(t=0,1,2\). No line passes through all three in general, so the system \(Ax=b\) has three equations, two unknowns and no solution.

Try: The two views are the same calculation: drag a data point and the vector \(b\) moves parallel to one axis, or drag \(b\) in space and the points move.

Seen in \(\mathbb R^3\), with one axis per data point, the reason is plain. The vectors \(Ax\) fill a plane, the column space of \(A\), spanned by \((1,1,1)\) and \((0,1,2)\), and the data vector \(b\) lies off that plane. Least squares replaces \(b\) by the point \(p=A\hat x\) of the plane closest to it. The closest point is the foot of the perpendicular, by Pythagoras: any other point \(Ax\) of the plane is at squared distance \(\|b-p\|^2+\|p-Ax\|^2\) from \(b\).

So the residual \(e=b-p\) is perpendicular to both columns, \(A^{\mathsf T}(b-A\hat x)=0\), and rearranged that is the normal equation \(A^{\mathsf T}A\hat x=A^{\mathsf T}b\). The three components of \(e\) are the vertical misses in the data plot, and the smallest possible sum of their squares is \(\|e\|^2\). Regression, signal filtering and the fitting of orbits to observations, for which Gauss used the method, are this picture in more dimensions.""",
 r"""直線 \(y=x_0+x_1t\) を \(t=0,1,2\) の3つのデータ点に当てはめます。一般に3点すべてを通る直線はないので、連立方程式 \(Ax=b\) は方程式が3つ、未知数が2つで、解がありません。

試す：2つの図は同じ計算です。データ点をドラッグすると \(b\) が1つの軸に平行に動き、空間で \(b\) をドラッグすると点が動きます。

データ点ごとに1つの軸をとった \(\mathbb R^3\) で見ると理由は明らかです。ベクトル \(Ax\) の全体は \((1,1,1)\) と \((0,1,2)\) の張る平面、つまり \(A\) の列空間を埋め、データのベクトル \(b\) はその外にあります。最小二乗法は \(b\) を、平面上で最も近い点 \(p=A\hat x\) に置き換えます。最も近い点が垂線の足であることはピタゴラスの定理からわかります。平面上のほかの点 \(Ax\) と \(b\) の距離の2乗は \(\|b-p\|^2+\|p-Ax\|^2\) だからです。

したがって残差 \(e=b-p\) は両方の列に垂直で \(A^{\mathsf T}(b-A\hat x)=0\)、整理すると正規方程式 \(A^{\mathsf T}A\hat x=A^{\mathsf T}b\) になります。\(e\) の3つの成分はデータの図での縦のずれで、その2乗の和の最小値が \(\|e\|^2\) です。回帰、信号のフィルタ、そしてガウスがこの方法を使った観測への軌道の当てはめは、この図をより高い次元で行うものです。""",
 [('Matrix','行列',r"A=\begin{pmatrix}1&0\\1&1\\1&2\end{pmatrix}"),
  ('Normal equation','正規方程式',r"A^{\mathsf T}A\,\hat x=A^{\mathsf T}b"),
  ('Projection','射影',r"p=A\hat x"),
  ('Residual','残差',r"A^{\mathsf T}(b-p)=0")],
 r"For \(b=(0.6,2.4,1.8)\), \(A^{\mathsf T}b=(4.8,6)\) and \(A^{\mathsf T}A=\begin{pmatrix}3&3\\3&5\end{pmatrix}\). Subtracting the two equations gives \(2\hat x_1=1.2\), so \(\hat x=(1,0.6)\). Then \(p=(1,1.6,2.2)\) and \(e=(-0.4,0.8,-0.4)\), which is perpendicular to \((1,1,1)\) and to \((0,1,2)\), and \(\|e\|^2=0.96\).",
 r"\(b=(0.6,2.4,1.8)\) のとき \(A^{\mathsf T}b=(4.8,6)\)、\(A^{\mathsf T}A=\begin{pmatrix}3&3\\3&5\end{pmatrix}\) です。2つの式の差から \(2\hat x_1=1.2\) なので \(\hat x=(1,0.6)\) です。すると \(p=(1,1.6,2.2)\)、\(e=(-0.4,0.8,-0.4)\) で、\(e\) は \((1,1,1)\) とも \((0,1,2)\) とも直交し、\(\|e\|^2=0.96\) です。",
 r"Least squares minimizes the sum of squared vertical misses. It is not the line closest to the points in perpendicular distance, and because misses are squared, a single outlier pulls it strongly.",
 r"最小二乗法が最小にするのは縦のずれの2乗の和です。点との垂直距離が最小の直線ではありません。またずれを2乗するので、外れ値が1つあるだけで大きく引っ張られます。",
 r'When is the residual zero?',r'残差が \(0\) になるのはいつですか？',
 r"When \(b\) already lies in the column space, that is, when the three points are collinear. The condition is \(b_1-2b_2+b_3=0\), since \((1,-2,1)\) is perpendicular to both columns.",
 r"\(b\) がはじめから列空間にあるとき、つまり3点が一直線上にあるときです。\((1,-2,1)\) は両方の列に垂直なので、条件は \(b_1-2b_2+b_3=0\) です。",
 [p('b1',r'Data at \(t=0\), \(b_1\)',r'\(t=0\) のデータ \(b_1\)',0,3,.1,.6),p('b2',r'Data at \(t=1\), \(b_2\)',r'\(t=1\) のデータ \(b_2\)',0,3,.1,2.4),p('b3',r'Data at \(t=2\), \(b_3\)',r'\(t=2\) のデータ \(b_3\)',0,3,.1,1.8)])
lab(t,'svd','5. Singular values and rank','5. 特異値と階数',
 r"""Every matrix, whatever its shape, sends some set of perpendicular directions to perpendicular directions. Take the unit vector \(v_1\) that \(A\) stretches most, and call the stretch \(\sigma_1\) and the image direction \(u_1\), so \(Av_1=\sigma_1u_1\).

Try: Play the three steps and watch the unit circle turn, stretch into an ellipse and turn again.

A vector perpendicular to \(v_1\) must go to a vector perpendicular to \(u_1\); otherwise tilting \(v_1\) slightly toward it would stretch even more. Repeating the argument in the space that is left gives the singular value decomposition \(A=U\Sigma V^{\mathsf T}\): rotate the input so that \(v_1,v_2\) lie on the axes, stretch by \(\sigma_1\ge\sigma_2\ge0\), and rotate the output onto \(u_1,u_2\) (with a reflection if \(\det A<0\)). The figure plays these three steps. The unit circle becomes an ellipse with semi-axes \(\sigma_1u_1\) and \(\sigma_2u_2\).

The singular values are the square roots of the eigenvalues of \(A^{\mathsf T}A\), and the number of nonzero ones is the rank. They also say how close \(A\) is to a matrix of lower rank. Dropping \(\sigma_2\) leaves \(A_1=\sigma_1u_1v_1^{\mathsf T}\), whose image is a line, and by the Eckart–Young theorem no matrix of rank one is closer to \(A\) than that: the error is exactly \(\sigma_2\). Keeping only the large singular values is how principal component analysis, image compression and recommendation systems reduce a big table to a few directions.""",
 r"""どんな形の行列も、ある直交する方向の組を直交する方向に移します。\(A\) が最も大きく伸ばす単位ベクトルを \(v_1\) とし、その倍率を \(\sigma_1\)、像の向きを \(u_1\) とすると \(Av_1=\sigma_1u_1\) です。

試す：3段階を再生し、単位円が回り、楕円に伸び、もう一度回る様子を見てください。

\(v_1\) に垂直なベクトルは \(u_1\) に垂直なベクトルに移らなければなりません。そうでなければ、\(v_1\) をその方向に少し傾けるとさらに伸びてしまうからです。残った空間で同じ議論を繰り返すと、特異値分解 \(A=U\Sigma V^{\mathsf T}\) が得られます。入力を回して \(v_1,v_2\) を軸に合わせ、\(\sigma_1\ge\sigma_2\ge0\) 倍に伸縮し、出力を \(u_1,u_2\) に回すのです（\(\det A<0\) なら鏡映も加わります）。図はこの3段階を再生します。単位円は、半軸が \(\sigma_1u_1\) と \(\sigma_2u_2\) の楕円になります。

特異値は \(A^{\mathsf T}A\) の固有値の平方根で、\(0\) でないものの個数が階数です。特異値は \(A\) が低い階数の行列にどれだけ近いかも表します。\(\sigma_2\) を除くと \(A_1=\sigma_1u_1v_1^{\mathsf T}\) が残り、その像は直線です。エッカート・ヤングの定理によれば、これより \(A\) に近い階数1の行列はなく、誤差はちょうど \(\sigma_2\) です。大きな特異値だけを残すことで、主成分分析、画像圧縮、推薦システムは大きな表を少数の方向に縮約します。""",
 [('Singular value decomposition','特異値分解',r"\begin{aligned}A&=U\Sigma V^{\mathsf T}\\&=\sigma_1u_1v_1^{\mathsf T}+\sigma_2u_2v_2^{\mathsf T}\end{aligned}"),
  ('Best rank-one approximation','最良の階数1近似',r"A_1=\sigma_1u_1v_1^{\mathsf T}"),
  ('Error','誤差',r"\|A-A_1\|_2=\sigma_2")],
 r"For \(A=\begin{pmatrix}3&0\\4&5\end{pmatrix}\), \(A^{\mathsf T}A=\begin{pmatrix}25&20\\20&25\end{pmatrix}\) has eigenvalues \(45\) and \(5\), with eigenvectors \((1,1)\) and \((1,-1)\). So \(\sigma_1=\sqrt{45}\approx6.708\) and \(\sigma_2=\sqrt5\approx2.236\), and their product \(\sqrt{225}=15\) is \(\det A\). The eigenvalues of \(A\) itself are \(3\) and \(5\), which are different numbers. The best rank-one approximation misses \(A\) by \(2.236\).",
 r"\(A=\begin{pmatrix}3&0\\4&5\end{pmatrix}\) では、\(A^{\mathsf T}A=\begin{pmatrix}25&20\\20&25\end{pmatrix}\) の固有値は \(45\) と \(5\)、固有ベクトルは \((1,1)\) と \((1,-1)\) です。よって \(\sigma_1=\sqrt{45}\approx6.708\)、\(\sigma_2=\sqrt5\approx2.236\) で、その積 \(\sqrt{225}=15\) は \(\det A\) です。\(A\) 自身の固有値は \(3\) と \(5\) で、これらとは別の数です。階数1の最良近似と \(A\) の差は \(2.236\) です。",
 r"Singular values are never negative and always exist, but they are not in general the eigenvalues of \(A\). The two agree in size exactly for normal matrices, symmetric ones among them, where the stretching directions are the eigenvectors.",
 r"特異値は負にならず必ず存在しますが、一般に \(A\) の固有値とは異なります。大きさが一致するのはちょうど正規行列（対称行列を含む）のときで、そのとき伸縮の方向は固有ベクトルです。",
 r'What happens when \(\sigma_2=0\)?',r'\(\sigma_2=0\) だとどうなりますか？',
 r"The ellipse collapses to a segment and the rank is one: \(A=A_1\), and \(v_2\) spans the kernel. Any tiny change of the entries makes \(\sigma_2\) positive again, which is why numerical rank is judged by the size of \(\sigma_2\), not by whether it is exactly zero.",
 r"楕円は線分に潰れ、階数は1です。\(A=A_1\) で、\(v_2\) が核を張ります。成分をわずかに変えるだけで \(\sigma_2\) は再び正になるので、数値計算での階数は、\(\sigma_2\) がちょうど \(0\) かどうかではなくその大きさで判断します。",
 [p('s1',r'First singular value \(\sigma_1\)',r'第1特異値 \(\sigma_1\)',1,3,.1,2),p('s2',r'Second singular value \(\sigma_2\)',r'第2特異値 \(\sigma_2\)',0,1,.05,.5),p('angle',r'Output direction \(u_1\) (degrees)',r'出力の向き \(u_1\)（度）',0,180,5,30),p('input',r'Input direction \(v_1\) (degrees)',r'入力の向き \(v_1\)（度）',0,180,5,20),p('rank','Singular values kept','残す特異値の個数',1,2,1,2)])
lab(t,'la-rank-nullity','6. Rank and nullity','6. 階数と退化次数',
 r"""A linear map \(A\) has two natural subspaces. The kernel is the set of vectors it sends to \(0\), and its dimension is the nullity; the image is the set of vectors it can produce, and its dimension is the rank. The rank–nullity theorem says that together they account for every dimension of the space you start from.

Try: Slide \(x\) along its line and \(Ax\) does not move. Then lift the third column out of the plane: the kernel shrinks to \(0\) and the image swells to all of space at the same moment.

The proof is short. Choose a basis \(u_1,\dots,u_k\) of the kernel and extend it to a basis \(u_1,\dots,u_n\) of the whole space. The vectors \(Au_{k+1},\dots,Au_n\) span the image, because \(A\) kills the first \(k\). They are also independent: if \(\sum c_iAu_i=0\), then \(\sum c_iu_i\) is in the kernel, so it is a combination of \(u_1,\dots,u_k\) as well, and a vector has only one expression in a basis, which forces every \(c_i=0\). So the image has dimension \(n-k\).

The figure shows what this means. The third column is made from the first two, so a whole violet line of vectors goes to \(0\), and every line parallel to it goes to a single point: two inputs have the same image exactly when they differ by an element of the kernel. The cube is squeezed along these lines onto a flat plate.""",
 r"""線形写像 \(A\) には2つの自然な部分空間があります。核は \(0\) に移るベクトルの全体で、その次元が退化次数です。像は作り出せるベクトルの全体で、その次元が階数です。階数・退化次数の定理は、この2つで元の空間のすべての次元が説明されると述べます。

試す：\(x\) を直線に沿って滑らせても \(Ax\) は動きません。次に第3列を平面から持ち上げると、核が \(0\) に縮むと同時に像が空間全体に広がります。

証明は短いものです。核の基底 \(u_1,\dots,u_k\) をとり、全体の基底 \(u_1,\dots,u_n\) に延長します。\(A\) は最初の \(k\) 個を消すので、\(Au_{k+1},\dots,Au_n\) が像を張ります。これらは独立でもあります。\(\sum c_iAu_i=0\) なら \(\sum c_iu_i\) は核の元なので \(u_1,\dots,u_k\) の組み合わせでもありますが、ベクトルを基底で表す方法は1通りなので、すべての \(c_i\) が \(0\) になります。したがって像の次元は \(n-k\) です。

図はその意味を示します。第3列は最初の2列から作られているので、紫の直線上のベクトルがすべて \(0\) に移り、それに平行な直線はどれも1点に移ります。2つの入力の像が等しいのは、差が核に入るとき、そのときに限ります。立方体はこれらの直線に沿って押しつぶされ、平らな板になります。""",
 [('Rank–nullity theorem','階数・退化次数の定理',r"\begin{aligned}\dim V&=\dim\ker A+\dim\operatorname{im}A\\&=\text{nullity}+\text{rank}\end{aligned}"),
  ('Same image','像が等しい条件',r"Ax=Ay\iff x-y\in\ker A")],
 r"With \(a_3=0.6a_1-0.5a_2\), \(A(0.6,-0.5,-1)=0.6a_1-0.5a_2-a_3=0\). The kernel is the line through \((0.6,-0.5,-1)\), so the nullity is \(1\), and \(a_1,a_2\) are independent, so the rank is \(2\): \(1+2=3\). With two dependent columns, \(a_2=0.6a_1\) and \(a_3=-0.5a_1\), the kernel is the plane spanned by \((0.6,-1,0)\) and \((-0.5,0,-1)\), and \(2+1=3\). For a \(3\times5\) matrix of rank \(3\) the nullity must be \(5-3=2\).",
 r"\(a_3=0.6a_1-0.5a_2\) のとき \(A(0.6,-0.5,-1)=0.6a_1-0.5a_2-a_3=0\) です。核は \((0.6,-0.5,-1)\) を通る直線なので退化次数は \(1\)、\(a_1,a_2\) は独立なので階数は \(2\) で、\(1+2=3\) です。2つの列が従属で \(a_2=0.6a_1\)、\(a_3=-0.5a_1\) のとき、核は \((0.6,-1,0)\) と \((-0.5,0,-1)\) の張る平面で、\(2+1=3\) です。階数 \(3\) の \(3\times5\) 行列なら、退化次数は \(5-3=2\) でなければなりません。",
 r"The theorem adds dimensions, not spaces: the kernel lives in the space \(A\) acts on and the image in the space it maps into. Even when the two are the same space, kernel and image can overlap, as for a matrix with \(A^2=0\).",
 r"この定理が足しているのは次元で、空間ではありません。核は \(A\) が作用する空間に、像は移る先の空間にあります。両者が同じ空間のときでも、\(A^2=0\) となる行列のように核と像が重なることがあります。",
 r'Why can a \(3\times3\) matrix with independent columns always solve \(Ax=b\)?',r'列が独立な \(3\times3\) 行列で \(Ax=b\) が必ず解けるのはなぜですか？',
 r"Independent columns mean that the kernel is \(0\), so the rank is \(3-0=3\) and the image is all of \(\mathbb R^3\): every \(b\) is reached. Solutions are unique as well, since two of them would differ by an element of the kernel.",
 r"列が独立なら核は \(0\) なので、階数は \(3-0=3\) で像は \(\mathbb R^3\) 全体です。どの \(b\) にも届きます。2つの解の差は核の元なので、解は1つだけです。",
 [['dep','Dependent columns','従属する列',0,1,1,0,[['one','1本'],['two','2本']]],p('al',r'Coefficient \(\alpha\)',r'係数 \(\alpha\)',-1.5,1.5,.1,.6),p('be',r'Coefficient \(\beta\)',r'係数 \(\beta\)',-1.5,1.5,.1,-.5),p('de',r'Lift \(\delta\) out of the span',r'張る空間からの持ち上げ \(\delta\)',0,1,.05,0),p('s',r'Slide \(x\) along the kernel',r'核に沿った \(x\) の移動',-1,1,.05,0)])
lab(t,'la-change-of-basis','7. One map, two bases','7. 1つの写像、2つの基底',
 r"""A matrix describes a map only after a basis has been chosen, so the same map has many matrices. Let the columns of \(P\) be the new basis vectors \(b_1,b_2\). A vector has coordinates \([v]_B=P^{-1}v\), and its image has coordinates \([Av]_B=P^{-1}Av=(P^{-1}AP)[v]_B\). Reading from the right: turn new coordinates into the vector, apply the map, and turn the result back. So the matrix in the new basis is \(P^{-1}AP\), and two matrices related in this way are called similar.

Try: Drag the basis onto the dashed lines and watch the image on the right become an upright rectangle.

They are the same map seen from two places, and anything that belongs to the map itself must agree. The characteristic polynomial does, because \(P^{-1}AP-\lambda I=P^{-1}(A-\lambda I)P\) and determinants multiply, and so do the eigenvalues, the determinant and the trace.

The entries do not, and this is an opportunity: choose the basis that makes them simple. If \(b_1\) and \(b_2\) are eigenvectors, the map sends each to a multiple of itself and \(P^{-1}AP\) is diagonal. On the left the tile spanned by the basis is carried to its image; on the right the same picture is redrawn with \(b_1,b_2\) as axes. Drag the basis onto the dashed lines and the right-hand image becomes an upright rectangle. A shear has only one such line and a quarter turn has none, so for them no real basis does the job.""",
 r"""行列が写像を表すのは基底を選んでからなので、同じ写像にも多くの行列があります。\(P\) の列を新しい基底ベクトル \(b_1,b_2\) とします。ベクトルの座標は \([v]_B=P^{-1}v\)、その像の座標は \([Av]_B=P^{-1}Av=(P^{-1}AP)[v]_B\) です。右から読むと、新しい座標をベクトルに変え、写像を施し、結果を座標に戻しています。したがって新しい基底での行列は \(P^{-1}AP\) で、このように結ばれる2つの行列を相似といいます。

試す：基底を破線の上にドラッグし、右の像がまっすぐな長方形になる様子を見てください。

これらは同じ写像を2か所から見たものなので、写像そのものに属する量は一致しなければなりません。特性多項式は、\(P^{-1}AP-\lambda I=P^{-1}(A-\lambda I)P\) と行列式の乗法性から一致し、固有値、行列式、トレースも一致します。

成分は一致しませんが、これは好機です。成分が簡単になる基底を選べばよいのです。\(b_1\) と \(b_2\) が固有ベクトルなら、写像はそれぞれを自分自身の定数倍に移すので \(P^{-1}AP\) は対角です。左では基底の張るタイルがその像に移り、右では同じ図を \(b_1,b_2\) を軸として描き直しています。基底を破線の上にドラッグすると、右の像はまっすぐな長方形になります。せん断にはそのような直線が1本しかなく、90度回転には1本もないので、実数の基底ではうまくいきません。""",
 [('New basis','新しい基底',r"P=\begin{pmatrix}b_1&b_2\end{pmatrix}"),
  ('Map in the new basis','新しい基底での写像',r"[Av]_B=(P^{-1}AP)\,[v]_B"),
  ('Same characteristic polynomial','特性多項式の一致',r"\det(P^{-1}AP-\lambda I)=\det(A-\lambda I)")],
 r"For \(A=\begin{pmatrix}1.25&0.75\\0.75&1.25\end{pmatrix}\), \(A(1,1)=(2,2)\) and \(A(-1,1)=(-0.5,0.5)\). With \(b_1=(1,1)\) and \(b_2=(-1,1)\) the matrix becomes \(\operatorname{diag}(2,0.5)\): the trace is \(2.5\) and the determinant \(1\) on both sides. The vector \(v=(1,0)\) has coordinates \((0.5,-0.5)\) and its image has \((1,-0.25)\). Back in standard coordinates that is \((1,1)-0.25\,(-1,1)=(1.25,0.75)\), the first column of \(A\).",
 r"\(A=\begin{pmatrix}1.25&0.75\\0.75&1.25\end{pmatrix}\) では \(A(1,1)=(2,2)\)、\(A(-1,1)=(-0.5,0.5)\) です。\(b_1=(1,1)\)、\(b_2=(-1,1)\) とすると行列は \(\operatorname{diag}(2,0.5)\) になり、どちらの側でもトレースは \(2.5\)、行列式は \(1\) です。ベクトル \(v=(1,0)\) の座標は \((0.5,-0.5)\)、その像の座標は \((1,-0.25)\) です。標準座標に戻すと \((1,1)-0.25\,(-1,1)=(1.25,0.75)\)、つまり \(A\) の第1列です。",
 r"Equal trace and determinant are necessary for similarity but not sufficient: the identity and the shear \(\begin{pmatrix}1&1\\0&1\end{pmatrix}\) agree in both, and no basis turns one into the other. Lengths and angles are not preserved either, unless the new basis is orthonormal.",
 r"トレースと行列式が等しいことは相似の必要条件ですが、十分条件ではありません。単位行列とせん断 \(\begin{pmatrix}1&1\\0&1\end{pmatrix}\) は両方とも一致しますが、どの基底でも互いに移り合いません。また、新しい基底が正規直交でない限り、長さや角度は保たれません。",
 r'Why is \(A^n\) easy to compute in an eigenbasis?',r'固有基底では \(A^n\) が簡単に計算できるのはなぜですか？',
 r"\((P^{-1}AP)^n=P^{-1}A^nP\), because every inner \(PP^{-1}\) cancels. If \(P^{-1}AP=\operatorname{diag}(\lambda_1,\lambda_2)\), its powers are \(\operatorname{diag}(\lambda_1^n,\lambda_2^n)\), so \(A^n=P\operatorname{diag}(\lambda_1^n,\lambda_2^n)P^{-1}\).",
 r"途中の \(PP^{-1}\) がすべて打ち消し合うので \((P^{-1}AP)^n=P^{-1}A^nP\) です。\(P^{-1}AP=\operatorname{diag}(\lambda_1,\lambda_2)\) ならそのべきは \(\operatorname{diag}(\lambda_1^n,\lambda_2^n)\) なので、\(A^n=P\operatorname{diag}(\lambda_1^n,\lambda_2^n)P^{-1}\) です。",
 [['map',r'Map \(A\)',r'写像 \(A\)',0,3,1,0,[['stretch','伸縮'],['averaging','平均'],['shear','せん断'],['quarter turn','90度回転']]],p('u1',r'\(b_1\), horizontal',r'\(b_1\) の横成分',-2,2,.1,1.4),p('u2',r'\(b_1\), vertical',r'\(b_1\) の縦成分',-2,2,.1,.3),p('w1',r'\(b_2\), horizontal',r'\(b_2\) の横成分',-2,2,.1,-.4),p('w2',r'\(b_2\), vertical',r'\(b_2\) の縦成分',-2,2,.1,1.2),p('x',r'\(v\), horizontal',r'\(v\) の横成分',-2,2,.1,-1.2),p('y',r'\(v\), vertical',r'\(v\) の縦成分',-2,2,.1,-.6)])
lab(t,'la-cayley-hamilton','8. A matrix satisfies its own equation','8. 行列は自分自身の方程式を満たす',
 r"""The characteristic polynomial \(p(\lambda)=\det(\lambda I-A)\) is built so that its roots are the eigenvalues. The Cayley–Hamilton theorem says more: put the matrix itself into it and the result is the zero matrix.

Try: Follow the violet path and check that its three legs end exactly at \(A^3v\).

For a \(3\times3\) matrix, with \(t\) the trace, \(s\) the sum of the three principal \(2\times2\) minors and \(d\) the determinant, this reads \(A^3=tA^2-sA+dI\). The third power is no new information. For any vector \(v\), the point \(A^3v\) is reached by walking \(d\) times \(v\), then \(-s\) times \(Av\), then \(t\) times \(A^2v\), which is the violet path in the figure.

The proof uses the adjugate, the transposed matrix of cofactors: \((\lambda I-A)\operatorname{adj}(\lambda I-A)=p(\lambda)I\) for every number \(\lambda\). The entries of the adjugate are polynomials of degree at most \(2\) in \(\lambda\), so it equals \(B_0+B_1\lambda+B_2\lambda^2\) with constant matrices \(B_i\). Compare the coefficients of \(1,\lambda,\lambda^2,\lambda^3\) on both sides, multiply the four equations on the left by \(I,A,A^2,A^3\) and add: on the left everything cancels, and on the right stands \(p(A)\).

No eigenvector is used, so the theorem also covers matrices that cannot be diagonalized. It follows that every power of \(A\), and its inverse when \(d\ne0\), is a combination of \(I\), \(A\) and \(A^2\).""",
 r"""特性多項式 \(p(\lambda)=\det(\lambda I-A)\) は、根が固有値になるように作られています。ケイリー・ハミルトンの定理はさらに強く、行列そのものを代入すると零行列になると述べます。

試す：紫の経路をたどり、三つの区間の終点がちょうど \(A^3v\) になることを確かめてください。

\(3\times3\) 行列では、\(t\) をトレース、\(s\) を3つの \(2\times2\) 主小行列式の和、\(d\) を行列式として \(A^3=tA^2-sA+dI\) です。3乗は新しい情報ではないのです。どのベクトル \(v\) についても、点 \(A^3v\) は \(v\) の \(d\) 倍、次に \(Av\) の \(-s\) 倍、次に \(A^2v\) の \(t\) 倍を進むと着きます。これが図の紫の経路です。

証明には余因子を並べて転置した行列（余因子行列）を使います。どの数 \(\lambda\) についても \((\lambda I-A)\operatorname{adj}(\lambda I-A)=p(\lambda)I\) です。余因子行列の成分は \(\lambda\) の2次以下の多項式なので、定数の行列 \(B_i\) を使って \(B_0+B_1\lambda+B_2\lambda^2\) と書けます。両辺の \(1,\lambda,\lambda^2,\lambda^3\) の係数を比べ、4つの等式に左から \(I,A,A^2,A^3\) を掛けて足します。左辺はすべて打ち消し合い、右辺には \(p(A)\) が残ります。

固有ベクトルは使わないので、対角化できない行列でも成り立ちます。したがって \(A\) のどのべきも、\(d\ne0\) のときの逆行列も、\(I\)、\(A\)、\(A^2\) の組み合わせです。""",
 [('Characteristic polynomial','特性多項式',r"\begin{aligned}p(\lambda)&=\det(\lambda I-A)\\&=\lambda^3-t\lambda^2+s\lambda-d\end{aligned}"),
  ('Cayley–Hamilton theorem','ケイリー・ハミルトンの定理',r"p(A)=A^3-tA^2+sA-dI=0"),
  ('Inverse','逆行列',r"A^{-1}=\tfrac1d\,(A^2-tA+sI)")],
 r"For \(A=\begin{pmatrix}2&1\\1&1\end{pmatrix}\) the polynomial is \(\lambda^2-3\lambda+1\), and indeed \(A^2=\begin{pmatrix}5&3\\3&2\end{pmatrix}=3A-I\). So \(A^3=3A^2-A=8A-3I\) without another matrix product, and \(A^{-1}=3I-A=\begin{pmatrix}1&-1\\-1&2\end{pmatrix}\). In three dimensions, eigenvalues \(1.2,-0.8,0.5\) give \(t=0.9\), \(s=-0.96+0.6-0.4=-0.76\) and \(d=-0.48\).",
 r"\(A=\begin{pmatrix}2&1\\1&1\end{pmatrix}\) の多項式は \(\lambda^2-3\lambda+1\) で、確かに \(A^2=\begin{pmatrix}5&3\\3&2\end{pmatrix}=3A-I\) です。したがって行列の積をこれ以上計算しなくても \(A^3=3A^2-A=8A-3I\)、\(A^{-1}=3I-A=\begin{pmatrix}1&-1\\-1&2\end{pmatrix}\) です。3次元では、固有値 \(1.2,-0.8,0.5\) から \(t=0.9\)、\(s=-0.96+0.6-0.4=-0.76\)、\(d=-0.48\) です。",
 r"Writing \(\det(A-A)=0\) is not a proof: in \(\det(\lambda I-A)\) the letter \(\lambda\) stands for a number, and the claim is about a matrix, not about a determinant. For a diagonalizable matrix the theorem is easy to see, since \(p\) kills each eigenvector, but that argument does not cover the last setting of the figure.",
 r"\(\det(A-A)=0\) と書くだけでは証明になりません。\(\det(\lambda I-A)\) の \(\lambda\) は数を表す文字で、主張は行列についてのもの、行列式についてのものではないからです。対角化できる行列なら、\(p\) が各固有ベクトルを消すので定理は容易に確かめられますが、その議論では図の最後の設定を扱えません。",
 r'How does the theorem give \(A^{-1}\) without elimination?',r'この定理を使うと、消去法なしで \(A^{-1}\) が得られるのはなぜですか？',
 r"Move \(dI\) to the other side: \(A(A^2-tA+sI)=dI\). If \(d=\det A\ne0\), dividing by \(d\) shows that \(\tfrac1d(A^2-tA+sI)\) is the inverse.",
 r"\(dI\) を移項すると \(A(A^2-tA+sI)=dI\) です。\(d=\det A\ne0\) なら \(d\) で割って、\(\tfrac1d(A^2-tA+sI)\) が逆行列だとわかります。",
 [['kind','Eigenvalues','固有値',0,2,1,1,[['three real','実数3つ'],['one real, one complex pair','実数1つと複素共役の組'],['a repeated one, too few eigenvectors','重複し固有ベクトルが不足']]],p('l1',r'\(\lambda_1\), or the real part of the pair',r'\(\lambda_1\)、または組の実部',-1.5,1.5,.05,.3),p('l2',r'\(\lambda_2\), or the imaginary part of the pair',r'\(\lambda_2\)、または組の虚部',-1.5,1.5,.05,.95),p('l3',r'\(\lambda_3\)',r'\(\lambda_3\)',-1.5,1.5,.05,.8)])
t=topic('fourier-analysis','Fourier analysis: functions made of waves','フーリエ解析：波で関数を作る',r"""Fourier analysis writes a function as a sum of waves. A \(2\pi\)-periodic function has coefficients \(\hat f(k)=\frac1{2\pi}\int_{-\pi}^{\pi}f(x)e^{-ikx}\,dx\), one for each frequency \(k\), and the partial sums \(S_Nf(x)=\sum_{|k|\le N}\hat f(k)e^{ikx}\) rebuild \(f\) from its first \(2N+1\) waves.

Three questions run through the subject. In what sense do the partial sums converge? In the mean always, by Parseval's identity \(\frac1{2\pi}\int|f|^2=\sum|\hat f(k)|^2\), which says the energy of a function is the sum of the energies of its frequencies; at a point, under smoothness conditions such as Dirichlet's, with the midpoint of any jump as the limit; uniformly only when \(f\) is continuous enough, and never across a jump, where the Gibbs overshoot of about \(9\%\) persists.

What does the transform do to operations? It turns convolution, the smoothing and filtering operation of signal processing, into multiplication, which is why averaging the partial sums (Fejér) converges where the sums themselves fail.

And what survives sampling? A signal band-limited below half the sampling rate is determined by its samples, and on a finite block of samples the discrete Fourier transform, computed by the fast Fourier transform in \(\tfrac n2\log_2n\) operations instead of \(n^2\), is the version a computer actually uses.

The experiments build a square wave from harmonics, slide one function across another, alias a cosine, compare the Dirichlet and Fejér kernels, measure the Gibbs constant and the energy budget, and take apart the FFT.""",r"""フーリエ解析は、関数を波の和として書き表します。周期 \(2\pi\) の関数は周波数 \(k\) ごとに係数 \(\hat f(k)=\frac1{2\pi}\int_{-\pi}^{\pi}f(x)e^{-ikx}\,dx\) をもち、部分和 \(S_Nf(x)=\sum_{|k|\le N}\hat f(k)e^{ikx}\) ははじめの \(2N+1\) 個の波から \(f\) を組み立て直します。

この分野には3つの問いが通っています。部分和はどんな意味で収束するのか。平均の意味では常に収束し、それを述べるのがパーセバルの等式 \(\frac1{2\pi}\int|f|^2=\sum|\hat f(k)|^2\) です。関数のエネルギーは各周波数のエネルギーの和だというのです。各点では、ディリクレの条件のような滑らかさの条件のもとで収束し、跳躍点での極限は中点です。一様収束は \(f\) が十分に連続なときに限られ、跳躍をまたいでは決して起こらず、約 \(9\%\) のギブスの行き過ぎが残ります。

変換は演算をどう変えるのか。信号処理の平滑化やフィルタの演算である畳み込みを掛け算に変えます。部分和そのものが失敗するところで、部分和を平均したもの（フェイエール）が収束するのはそのためです。

標本化で何が残るのか。標本化周波数の半分未満に帯域制限された信号は標本で決まります。有限個の標本の区間では離散フーリエ変換が計算機の実際に使う形で、高速フーリエ変換は \(n^2\) ではなく \(\tfrac n2\log_2n\) 回の演算でそれを計算します。

ここでの実験では、調和波から矩形波を作り、関数を別の関数の上で滑らせ、余弦波を折り返し、ディリクレ核とフェイエール核を比べ、ギブス定数とエネルギーの収支を測り、FFT を分解します。""",'analysis','Trigonometry, complex exponentials and integration','三角関数、複素指数関数、積分','Stanford · The Fourier Transform and its Applications','https://see.stanford.edu/Course/EE261')
lab(t,'harmonics','1. Reconstruct a square wave','1. 矩形波を再構成する',
 r"""The square wave \(f(x)=\operatorname{sgn}x\) on \((-\pi,\pi)\), repeated with period \(2\pi\), is odd, so only sine terms appear, and \(b_k=\frac1\pi\int_{-\pi}^{\pi}f(x)\sin kx\,dx=\frac2\pi\int_0^\pi\sin kx\,dx=\frac{2(1-\cos k\pi)}{\pi k}\), which is \(\frac4{\pi k}\) for odd \(k\) and \(0\) for even \(k\). The slider adds the odd harmonics one at a time, and the partial sum \(S_N\) with \(N\) terms gets visibly closer to the square wave on the flat parts.

Try: Add harmonics with the slider and watch the overshoot beside each jump: it gets narrower but not lower.

Three things are worth watching. At the jump itself the series converges to \(0\), the midpoint of \(-1\) and \(1\), as Dirichlet's theorem predicts, whatever value \(f\) is given at that point. Away from the jumps the convergence is pointwise but slow, because the coefficients decay only like \(1/k\): a function with a jump can do no better.

And next to each jump the partial sums overshoot. The peak sits at \(x=\pi/2N\), as the zoomed panel shows, and its height tends to \(\frac2\pi\operatorname{Si}(\pi)\approx1.17898\), an overshoot of about \(8.95\%\) of the jump of \(2\), no matter how many terms are added. This is the Gibbs phenomenon.

It is consistent with convergence: at each fixed \(x>0\) the overshoot eventually moves past, and the \(L^2\) error, shown in the readout, tends to \(0\). What fails is uniform convergence, and it must, since a uniform limit of continuous functions is continuous.""",
 r"""\((-\pi,\pi)\) 上の矩形波 \(f(x)=\operatorname{sgn}x\) を周期 \(2\pi\) で繰り返したものは奇関数なので正弦の項だけが現れ、\(b_k=\frac1\pi\int_{-\pi}^{\pi}f(x)\sin kx\,dx=\frac2\pi\int_0^\pi\sin kx\,dx=\frac{2(1-\cos k\pi)}{\pi k}\) は、奇数 \(k\) で \(\frac4{\pi k}\)、偶数 \(k\) で \(0\) です。スライダーは奇数次の調和波を1つずつ加え、\(N\) 項の部分和 \(S_N\) は平らな部分で目に見えて矩形波に近づきます。

試す：スライダーで調和波を加え、跳躍の隣の行き過ぎが狭くなっても低くはならないことを確かめてください。

注目すべき点が3つあります。跳躍点そのものでは、ディリクレの定理のとおり、その点での \(f\) の値にかかわらず級数は \(-1\) と \(1\) の中点 \(0\) に収束します。跳躍から離れたところでは各点収束しますが遅く、係数が \(1/k\) のようにしか減衰しないためです。跳躍をもつ関数ではこれ以上は望めません。

そして各跳躍の隣で部分和は行き過ぎます。拡大図のように山は \(x=\pi/2N\) にあり、その高さは項をいくら加えても \(\frac2\pi\operatorname{Si}(\pi)\approx1.17898\)、つまり跳躍幅 \(2\) の約 \(8.95\%\) の行き過ぎに近づきます。これがギブス現象です。

これは収束と矛盾しません。各 \(x>0\) を固定すると行き過ぎはやがて通り過ぎ、読み取り欄の \(L^2\) 誤差は \(0\) に近づきます。成り立たないのは一様収束で、連続関数の一様極限は連続なので、成り立たないはずなのです。""",
 [('Partial sum','部分和',r"S_N(x)=\frac4\pi\sum_{k=0}^{N-1}\frac{\sin((2k+1)x)}{2k+1}"),
  ('Limit of the peak','山の高さの極限',r"\begin{aligned}\max S_N&\to\frac2\pi\operatorname{Si}(\pi)\\&=\frac2\pi\int_0^\pi\frac{\sin t}t\,dt\\&\approx1.17898\end{aligned}")],
 r"With one term, \(S_1(x)=\frac4\pi\sin x\) peaks at \(\frac4\pi\approx1.273\) at \(x=\pi/2\). With \(N=5\) terms (up to \(\sin9x\)) the peak is at \(x=\pi/10\) with height about \(1.1823\), and with \(N=30\) it is at \(x=\pi/60\) with height about \(1.1791\): the height settles near \(1.179\) while the position moves toward the jump.",
 r"1項では \(S_1(x)=\frac4\pi\sin x\) で、山は \(x=\pi/2\) で \(\frac4\pi\approx1.273\) です。\(N=5\) 項（\(\sin9x\) まで）では山は \(x=\pi/10\) で高さ約 \(1.1823\)、\(N=30\) 項では \(x=\pi/60\) で高さ約 \(1.1791\) です。高さは \(1.179\) 近くに落ち着き、位置は跳躍に近づいていきます。",
 r"More terms do not reduce the overshoot relative to the jump; they only make it narrower. Rounding or filtering the coefficients (Fejér means, the Lanczos factor) removes it, at the price of a less sharp edge.",
 r"項を増やしても、跳躍幅に対する行き過ぎの割合は減らず、幅が狭くなるだけです。係数を丸めたりフィルタを掛けたり（フェイエール平均、ランチョスの因子）すると行き過ぎは消えますが、そのぶん縁がなまります。",
 'Does the Fourier series of the square wave converge uniformly?','矩形波のフーリエ級数は一様収束しますか？',
 r"No. Each partial sum is continuous, and a uniform limit of continuous functions is continuous, but the square wave is not. The Gibbs overshoot of about \(8.95\%\) of the jump never goes away.",r"いいえ。各部分和は連続で、連続関数の一様極限は連続ですが、矩形波は連続ではありません。跳躍幅の約 \(8.95\%\) のギブスの行き過ぎは決して消えません。",
 [p('n',r'Odd harmonics \(N\)',r'奇数次の項数 \(N\)',1,30,1,5)])
lab(t,'convolution','2. Convolution as overlap','2. 重なりとしての畳み込み',
 r"""The convolution \((f*g)(t)=\int f(\tau)\,g(t-\tau)\,d\tau\) is built in three moves: reflect \(g\) to get \(g(-\tau)\), slide it by \(t\) to get \(g(t-\tau)\), and integrate the product with \(f\). The top panel does exactly this, with \(f\) the unit pulse \(\mathbf 1_{[-\frac12,\frac12]}\) and the shaded region the product \(f(\tau)g(t-\tau)\); its area is the value of \(f*g\) at \(t\), traced in the bottom panel.

Try: Drag either orange handle to move \(t\).

For two unit pulses the product is \(1\) exactly on the overlap of two intervals, so \(f*g(t)\) is the overlap length \(\max(0,1-|t|)\), a triangle: convolving two discontinuous functions has produced a continuous one. Convolution smooths.

The ramp \(g(s)=2s\) on \([0,1]\) shows the reflection: the dashed \(g\) leans right, but \(g(t-\tau)\) leans left as a function of \(\tau\), so the output rises slowly and falls fast. The one-sided decay \(g(s)=e^{-s}\) is the impulse response of a first-order low-pass filter, such as an RC circuit: the output at time \(t\) is a weighted memory of the input over the past, with recent values counting most. In every case \(\int f*g=\int f\cdot\int g\), here \(1\).

The deeper reason convolution matters is the convolution theorem: the Fourier transform turns it into multiplication, \(\widehat{f*g}=\hat f\,\hat g\), so filtering a signal means multiplying its spectrum by the transform of the filter.""",
 r"""畳み込み \((f*g)(t)=\int f(\tau)\,g(t-\tau)\,d\tau\) は3つの手順でできています。\(g\) を反転して \(g(-\tau)\) にし、\(t\) だけずらして \(g(t-\tau)\) にし、\(f\) との積を積分します。上の図はまさにこれを行い、\(f\) は単位パルス \(\mathbf 1_{[-\frac12,\frac12]}\)、塗られた領域は積 \(f(\tau)g(t-\tau)\) です。その面積が \(t\) での \(f*g\) の値で、下の図に描かれます。

試す：どちらかの橙のハンドルをドラッグすると \(t\) が動きます。

2つの単位パルスでは、積は2つの区間の重なりの上でちょうど \(1\) なので、\(f*g(t)\) は重なりの長さ \(\max(0,1-|t|)\)、つまり三角形です。不連続な2つの関数の畳み込みが連続な関数を生んだのです。畳み込みは滑らかにします。

傾斜 \(g(s)=2s\)（\([0,1]\) 上）では反転が見えます。破線の \(g\) は右に傾いていますが、\(\tau\) の関数としての \(g(t-\tau)\) は左に傾くので、出力はゆっくり上がって速く下がります。片側の減衰 \(g(s)=e^{-s}\) は、RC 回路のような1次の低域通過フィルタのインパルス応答です。時刻 \(t\) の出力は過去の入力を重みづけて記憶したもので、最近の値ほど大きく数えられます。どの場合も \(\int f*g=\int f\cdot\int g\) で、ここでは \(1\) です。

畳み込みが重要なもっと深い理由は畳み込み定理です。フーリエ変換は畳み込みを掛け算 \(\widehat{f*g}=\hat f\,\hat g\) に変えるので、信号にフィルタを掛けることは、スペクトルにフィルタの変換を掛けることなのです。""",
 [('Convolution','畳み込み',r"(f*g)(t)=\int_{\mathbb R}f(\tau)\,g(t-\tau)\,d\tau"),
  ('Two unit pulses','二つの単位パルス',r"\begin{aligned}&\mathbf 1_{[-\frac12,\frac12]}*\mathbf 1_{[-\frac12,\frac12]}\\&\quad{}=\max(0,1-|t|)\end{aligned}"),
  ('Convolution theorem','畳み込み定理',r"\widehat{f*g}=\hat f\,\hat g")],
 r"Two unit pulses at shift \(t=0.25\) overlap on \([-0.25,0.5]\), of length \(0.75=1-|0.25|\). For the decay, \((f*g)(t)=\int_{t-\frac12}^{t+\frac12}e^{-s}\mathbf 1_{s\ge0}\,ds\); at \(t=1\) this is \(e^{-0.5}-e^{-1.5}\approx0.383\).",
 r"2つの単位パルスはずれ \(t=0.25\) で \([-0.25,0.5]\) 上で重なり、長さは \(0.75=1-|0.25|\) です。減衰では \((f*g)(t)=\int_{t-\frac12}^{t+\frac12}e^{-s}\mathbf 1_{s\ge0}\,ds\) で、\(t=1\) では \(e^{-0.5}-e^{-1.5}\approx0.383\) です。",
 r"Convolution reflects before it shifts. For symmetric pulses the reflection is invisible, which hides the difference from correlation, \(\int f(\tau)g(t+\tau)\,d\tau\); the ramp makes it visible.",
 r"畳み込みでは移動の前に反転します。対称なパルスでは反転が見えず、相関 \(\int f(\tau)g(t+\tau)\,d\tau\) との違いが隠れますが、傾斜ではそれが見えます。",
 r'Why is the convolution of two unit pulses zero at shift \(t=1.2\)?',r'2つの単位パルスの畳み込みがずれ \(t=1.2\) で \(0\) になるのはなぜですか？',
 r"The two supports no longer overlap: \(f(\tau)g(1.2-\tau)=0\) for every \(\tau\), since the triangle \(\max(0,1-|t|)\) vanishes for \(|t|\ge1\).",r"2つの台がもう重ならないからです。どの \(\tau\) でも \(f(\tau)g(1.2-\tau)=0\) で、三角形 \(\max(0,1-|t|)\) は \(|t|\ge1\) で \(0\) です。",
 [p('t',r'Shift \(t\)',r'ずれ \(t\)',-1.5,2.5,.05,.25),['shape',r'Second function \(g\)',r'2つ目の関数 \(g\)',0,2,1,0,[['Pulse','パルス'],['Ramp','傾斜'],['Decay','減衰']]]])
lab(t,'sampling','3. Sampling and aliasing','3. 標本化とエイリアシング',
 r"""Sampling a signal at \(f_s\) samples per second keeps only the values \(x_n=x(n/f_s)\). For a cosine of frequency \(f\) these are \(\cos(2\pi fn/f_s)\), and because \(n\) is an integer, adding any multiple of \(f_s\) to \(f\), or changing its sign, gives exactly the same numbers: \(\cos(2\pi(f+kf_s)n/f_s)=\cos(2\pi fn/f_s+2\pi kn)\). So the samples cannot tell \(f\) from \(f_s-f\), \(f_s+f\), \(2f_s-f\), and so on.

Try: Raise the frequency past half the sampling rate and watch the gold samples settle on the slow dashed cosine.

Every frequency is equivalent to exactly one in the band \([0,f_s/2]\), its alias \(f_{\rm alias}=|((f+f_s/2)\bmod f_s)-f_s/2|\). The top panel shows the effect: when \(f\) exceeds half the sampling rate, the gold samples of the fast cosine lie exactly on the slow dashed cosine at the alias frequency, and a reconstruction from the samples would produce the slow one. The bottom panel shows why: sampling copies the spectrum of the signal to every \(kf_s\pm f\), and only the copy inside the visible band \([0,f_s/2]\) is seen.

The Nyquist and Shannon sampling theorem states the positive side: a signal whose spectrum lies strictly below \(f_s/2\) is determined by its samples and can be rebuilt by sinc interpolation. This is why audio is recorded at \(44.1\) kHz, above twice the \(20\) kHz limit of hearing, and why the input is low-pass filtered first: anything above \(f_s/2\) left in the signal would fold back as a false tone. Wagon wheels that seem to turn backward on film are the same effect in time.""",
 r"""信号を毎秒 \(f_s\) 個の割合で標本化すると、値 \(x_n=x(n/f_s)\) だけが残ります。周波数 \(f\) の余弦波ではこれは \(\cos(2\pi fn/f_s)\) で、\(n\) は整数なので、\(f\) に \(f_s\) の倍数を加えても符号を変えても \(\cos(2\pi(f+kf_s)n/f_s)=\cos(2\pi fn/f_s+2\pi kn)\) となり、まったく同じ数が得られます。したがって標本は \(f\) を \(f_s-f\)、\(f_s+f\)、\(2f_s-f\) などと区別できません。

試す：周波数を標本化周波数の半分より上げ、金色の標本が遅い破線の余弦波に乗る様子を見てください。

どの周波数も帯域 \([0,f_s/2]\) 内のちょうど1つの周波数、つまりエイリアス \(f_{\rm alias}=|((f+f_s/2)\bmod f_s)-f_s/2|\) と同等です。上の図がその効果を示します。\(f\) が標本化周波数の半分を超えると、速い余弦波の金色の標本は、エイリアス周波数の遅い破線の余弦波の上にぴったり乗り、標本から再構成すると遅い方ができてしまいます。下の図がその理由を示します。標本化は信号のスペクトルをすべての \(kf_s\pm f\) に複製し、見えるのは見える帯域 \([0,f_s/2]\) 内の複製だけです。

ナイキストとシャノンの標本化定理は肯定的な側を述べます。スペクトルが \(f_s/2\) より真に下にある信号は標本で決まり、sinc 補間で組み立て直せます。音声が人の可聴限界 \(20\) kHz の2倍を超える \(44.1\) kHz で録音され、入力にまず低域通過フィルタが掛けられるのはこのためです。\(f_s/2\) を超える成分が信号に残っていると、偽の音として折り返されるのです。映画の中の馬車の車輪が逆回りに見えるのも、時間について同じ効果です。""",
 [('Samples','標本',r"x_n=\cos(2\pi fn/f_s)"),
  ('Alias frequency','エイリアス周波数',r"f_{\rm alias}=\left|\big((f+f_s/2)\bmod f_s\big)-f_s/2\right|"),
  ('Sampling theorem','標本化定理',r"f<\tfrac{f_s}2\ \Rightarrow\ x\ \text{determined by}\ (x_n)")],
 r"A \(7\) Hz cosine sampled at \(10\) Hz: \(f_s/2=5\), and \(((7+5)\bmod10)-5=-3\), so the alias is \(3\) Hz. Indeed \(\cos(2\pi\cdot7n/10)=\cos(2\pi n-2\pi\cdot3n/10)=\cos(2\pi\cdot3n/10)\). At \(f_s=15\) Hz the \(7\) Hz tone is below \(7.5\) Hz and is seen correctly.",
 r"\(7\) Hz の余弦波を \(10\) Hz で標本化すると、\(f_s/2=5\)、\(((7+5)\bmod10)-5=-3\) なので、エイリアスは \(3\) Hz です。実際 \(\cos(2\pi\cdot7n/10)=\cos(2\pi n-2\pi\cdot3n/10)=\cos(2\pi\cdot3n/10)\) です。\(f_s=15\) Hz なら \(7\) Hz の音は \(7.5\) Hz 未満なので正しく見えます。",
 r"The sampling theorem assumes a band-limited signal, infinitely many samples and ideal sinc reconstruction. Exactly at \(f=f_s/2\) a sine gives all-zero samples, so the condition must be strict.",
 r"標本化定理は、帯域制限された信号、無限個の標本、理想的な sinc 再構成を仮定しています。ちょうど \(f=f_s/2\) では正弦波の標本はすべて \(0\) になるので、条件は真の不等号でなければなりません。",
 r'What sampling rate avoids aliasing for a signal band-limited to \(7\) Hz?',r'\(7\) Hz 以下に帯域制限された信号で折り返しを避ける標本化周波数は？',
 r"Any rate strictly greater than \(14\) Hz, twice the highest frequency present.",r"含まれる最高周波数の2倍、\(14\) Hz より真に大きい周波数ならどれでもかまいません。",
 [p('f',r'Signal frequency \(f\) (Hz)',r'信号周波数 \(f\)（Hz）',1,12,.5,7),p('fs',r'Sampling rate \(f_s\) (Hz)',r'標本化周波数 \(f_s\)（Hz）',2,30,1,10)])
lab(t,'fa-dirichlet','4. Dirichlet and Fejér kernels: why partial sums converge, and why their averages converge better','4. ディリクレ核とフェイエール核：部分和が収束する理由と、その平均がよりよく収束する理由',
 r"""Substituting the coefficients into the partial sum turns \(S_Nf\) into a convolution: \(S_Nf(x)=\frac1{2\pi}\int_{-\pi}^{\pi}f(x-t)D_N(t)\,dt\), with the Dirichlet kernel \(D_N(t)=\sum_{|k|\le N}e^{ikt}=\frac{\sin((N+\frac12)t)}{\sin(t/2)}\). It has mean \(1\) over a period and a central peak of height \(2N+1\) and width about \(4\pi/(2N+1)\), so \(S_Nf(x)\) is a local weighted average of \(f\) near \(x\).

Try: Press Play to watch both sums build up as \(N\) grows, and drag the gold point to compare them with the Dirichlet limit.

The trouble is that \(D_N\) is not positive: its side lobes alternate in sign and decay only like \(1/|t|\), so \(\frac1{2\pi}\int|D_N|\), the Lebesgue constant \(L_N\), grows like \(\frac4{\pi^2}\ln N\). This is what allows overshoot, and it is why there are continuous functions whose Fourier series diverge at a point. Convergence needs some smoothness.

Dirichlet's theorem: if \(f\) is piecewise continuously differentiable, \(S_Nf(x)\to\frac12(f(x^+)+f(x^-))\) at every \(x\); the proof writes \(S_Nf(x)-f(x)\) as the Fourier coefficient of a function that is integrable thanks to the smoothness, and the Riemann and Lebesgue lemma sends it to \(0\).

Fejér's idea was to average the partial sums: \(\sigma_N=\frac1{N+1}(S_0+\dots+S_N)\) is convolution with \(F_N=\frac1{N+1}\big(\frac{\sin((N+1)t/2)}{\sin(t/2)}\big)^2\), which is never negative. A positive kernel of mean \(1\) that concentrates at \(0\) is an approximate identity, and Fejér's theorem follows: \(\sigma_Nf\to f\) uniformly for every continuous \(f\), with no overshoot, because each \(\sigma_Nf(x)\) is an honest average of values of \(f\).""",
 r"""係数を部分和に代入すると \(S_Nf\) は畳み込み \(S_Nf(x)=\frac1{2\pi}\int_{-\pi}^{\pi}f(x-t)D_N(t)\,dt\) になります。ここでディリクレ核は \(D_N(t)=\sum_{|k|\le N}e^{ikt}=\frac{\sin((N+\frac12)t)}{\sin(t/2)}\) です。1周期の平均は \(1\) で、高さ \(2N+1\)、幅およそ \(4\pi/(2N+1)\) の中央の山をもつので、\(S_Nf(x)\) は \(x\) の近くでの \(f\) の局所的な加重平均です。

試す：再生を押すと \(N\) の増加とともに両方の和ができあがる様子が見られ、金色の点をドラッグすると、ディリクレの極限と比べられます。

困るのは \(D_N\) が正でないことです。側面の山は符号を交互に変え、\(1/|t|\) のようにしか減衰しないので、\(\frac1{2\pi}\int|D_N|\)、つまりルベーグ定数 \(L_N\) は \(\frac4{\pi^2}\ln N\) のように増えます。これが行き過ぎを許し、フーリエ級数がある点で発散する連続関数が存在する理由でもあります。収束にはある程度の滑らかさが必要です。

ディリクレの定理：\(f\) が区分的に連続微分可能なら、すべての \(x\) で \(S_Nf(x)\to\frac12(f(x^+)+f(x^-))\) です。証明では \(S_Nf(x)-f(x)\) を、滑らかさのおかげで可積分となる関数のフーリエ係数として書き、リーマン・ルベーグの補題でそれを \(0\) に送ります。

フェイエールの着想は部分和を平均することでした。\(\sigma_N=\frac1{N+1}(S_0+\dots+S_N)\) は \(F_N=\frac1{N+1}\big(\frac{\sin((N+1)t/2)}{\sin(t/2)}\big)^2\) との畳み込みで、この核は決して負になりません。平均が \(1\) で \(0\) に集中する正の核は近似単位元であり、フェイエールの定理が従います。すべての連続関数 \(f\) について \(\sigma_Nf\to f\) は一様収束で、行き過ぎもありません。各 \(\sigma_Nf(x)\) が \(f\) の値の正真正銘の平均だからです。""",
 [('Partial sum','部分和',r"S_Nf=f*D_N"),
  ('Dirichlet kernel','ディリクレ核',r"D_N(t)=\frac{\sin((N+\frac12)t)}{\sin(t/2)}"),
  ('Average of partial sums','部分和の平均',r"\sigma_Nf=\frac{S_0f+\dots+S_Nf}{N+1}=f*F_N"),
  ('Fejér kernel','フェイエール核',r"F_N(t)=\frac1{N+1}\Big(\frac{\sin(\frac{N+1}2t)}{\sin\frac t2}\Big)^2\ge0")],
 r"\(F_1(t)=\tfrac12(D_0+D_1)=1+\cos t\), and \(F_2(t)=1+\tfrac43\cos t+\tfrac23\cos2t\): the frequency-\(k\) coefficient is multiplied by \(1-\frac k{N+1}\). For the square wave at \(N=10\), \(S_{10}f\) peaks at about \(1.18\) near the jump, while \(\sigma_{10}f\) stays below \(1\) everywhere. The Lebesgue constants are \(L_1=\tfrac13+\tfrac{2\sqrt3}\pi\approx1.436\) and \(L_{40}\approx2.77\).",
 r"\(F_1(t)=\tfrac12(D_0+D_1)=1+\cos t\)、\(F_2(t)=1+\tfrac43\cos t+\tfrac23\cos2t\) で、周波数 \(k\) の係数には \(1-\frac k{N+1}\) が掛かります。矩形波の \(N=10\) では、\(S_{10}f\) は跳躍の近くで約 \(1.18\) の山をもちますが、\(\sigma_{10}f\) はどこでも \(1\) 未満です。ルベーグ定数は \(L_1=\tfrac13+\tfrac{2\sqrt3}\pi\approx1.436\)、\(L_{40}\approx2.77\) です。",
 r"Continuity alone does not give pointwise convergence of \(S_Nf\) (du Bois-Reymond, 1873), although Carleson proved in 1966 that the series of an \(L^2\) function converges almost everywhere. Fejér means converge for every continuous \(f\), but more slowly than \(S_Nf\) for smooth \(f\).",
 r"連続性だけでは \(S_Nf\) の各点収束は保証されません（デュ・ボワ＝レーモン、1873年）。ただしカールソンは1966年に、\(L^2\) 関数の級数がほとんどいたるところで収束することを証明しました。フェイエール平均はすべての連続関数で収束しますが、滑らかな \(f\) では \(S_Nf\) より収束が遅くなります。",
 r'Why can \(\sigma_Nf\) never overshoot \(\max f\), while \(S_Nf\) can?',r'\(S_Nf\) は \(\max f\) を超えられるのに、\(\sigma_Nf\) が決して超えられないのはなぜですか？',
 r"\(\sigma_Nf(x)\) is an average of values of \(f\) with the weight \(F_N\ge0\) of total mass \(1\), so it lies between \(\min f\) and \(\max f\). The weight \(D_N\) behind \(S_Nf\) also has mass \(1\) but takes negative values.",r"\(\sigma_Nf(x)\) は全体の重さが \(1\) の重み \(F_N\ge0\) による \(f\) の値の平均なので、\(\min f\) と \(\max f\) の間にあります。\(S_Nf\) の背後の重み \(D_N\) も重さは \(1\) ですが、負の値をとります。",
 [p('N',r'Frequency cutoff \(N\)',r'周波数の上限 \(N\)',1,40,1,6),['fn',r'Function \(f\)',r'関数 \(f\)',0,2,1,0,[['Square','矩形波'],['Sawtooth','のこぎり波'],['Triangle','三角波']]],p('x0',r'Point \(x\)',r'点 \(x\)',-3.1,3.1,.01,.5)])
lab(t,'fa-gibbs',"5. The Gibbs constant and Parseval's identity","5. ギブス定数とパーセバルの等式",
 r"""Two measurements of how well \(S_Nf\) approximates \(f\) tell opposite stories, and both are exact. The first is the worst error near a jump. Write \(u\) for \(N\) times the distance from a jump of size \(J\) at \(x_0\), measured on the side where the overshoot is. Summing the sine series near the jump turns it into a Riemann sum for an integral, and the scaled error \((S_Nf-f)/J\to\operatorname{Si}(u)/\pi-\tfrac12\), where \(\operatorname{Si}(u)=\int_0^u\frac{\sin t}t\,dt\).

Try: Compare the two panels: on the left the square wave and the sawtooth share one curve, on the right the missing energy shrinks.

The limit is universal: it does not depend on the function, only on the size of the jump, and the left panel shows the square wave and the sawtooth collapsing onto the same curve. Its maximum, at \(u=\pi\), is \(\operatorname{Si}(\pi)/\pi-\tfrac12\approx0.08949\), so the partial sums overshoot by \(0.0895J\), about \(9\%\) of the jump, for every \(N\). Henry Wilbraham found this in 1848 and J. Willard Gibbs rediscovered it in 1899.

The second is the average error. Because the waves \(e^{ikx}\) are orthogonal, the energy of \(f\) splits by frequency, Parseval's identity \(\frac1{2\pi}\int|f|^2=\frac{a_0^2}4+\frac12\sum_k(a_k^2+b_k^2)\), and the mean square error of \(S_Nf\) is exactly the energy not yet captured, which tends to \(0\). The right panel shows that budget.

So \(S_Nf\to f\) in the mean, the error shrinking like \(1/N\) for a function with a jump, while the overshoot never shrinks: the region where it lives just gets narrower. Parseval also turns into a machine for sums: the sawtooth gives \(\sum1/k^2=\pi^2/6\), Euler's Basel problem, and the triangle wave, which is continuous and shows no Gibbs effect at all, gives \(\sum_{k\ \mathrm{odd}}1/k^4=\pi^4/96\).""",
 r"""\(S_Nf\) が \(f\) をどれだけよく近似するかを測る2つの量は、反対の話をし、しかもどちらも正確です。1つ目は跳躍の近くでの最悪の誤差です。点 \(x_0\) にある大きさ \(J\) の跳躍から、行き過ぎの起こる側へ測った距離の \(N\) 倍を \(u\) とします。跳躍の近くで正弦級数を足すと、それはある積分のリーマン和になり、拡大した誤差は \((S_Nf-f)/J\to\operatorname{Si}(u)/\pi-\tfrac12\) となります。ここで \(\operatorname{Si}(u)=\int_0^u\frac{\sin t}t\,dt\) です。

試す：二つの図を比べてください。左では矩形波とのこぎり波が一つの曲線に重なり、右ではまだ取り込まれていないエネルギーが減っていきます。

この極限は普遍的で、関数にはよらず跳躍の大きさだけで決まります。左の図では矩形波とのこぎり波が同じ曲線に重なります。最大値は \(u=\pi\) での \(\operatorname{Si}(\pi)/\pi-\tfrac12\approx0.08949\) なので、部分和はどの \(N\) でも \(0.0895J\)、つまり跳躍幅の約 \(9\%\) だけ行き過ぎます。これを1848年にヘンリー・ウィルブラハムが見つけ、1899年にウィラード・ギブスが再発見しました。

2つ目は平均の誤差です。波 \(e^{ikx}\) は互いに直交するので、\(f\) のエネルギーは周波数ごとに分かれます。これがパーセバルの等式 \(\frac1{2\pi}\int|f|^2=\frac{a_0^2}4+\frac12\sum_k(a_k^2+b_k^2)\) で、\(S_Nf\) の平均2乗誤差はちょうどまだ取り込まれていないエネルギーに等しく、\(0\) に近づきます。右の図がその収支を示します。

つまり \(S_Nf\to f\) は平均の意味で成り立ち、跳躍をもつ関数では誤差は \(1/N\) のように縮みますが、行き過ぎは決して縮まず、それが生じる領域が狭くなるだけです。パーセバルの等式は和を求める道具にもなります。のこぎり波からはオイラーのバーゼル問題 \(\sum1/k^2=\pi^2/6\) が、連続でギブス現象のまったくない三角波からは \(\sum_{k\ \mathrm{奇数}}1/k^4=\pi^4/96\) が得られます。""",
 [('Error near a jump','跳躍の近くの誤差',r"\frac{S_Nf-f}{J}\Big(x_0+\frac uN\Big)\to\frac{\operatorname{Si}(u)}\pi-\frac12"),
  ('Overshoot','行き過ぎ',r"\frac{\operatorname{Si}(\pi)}\pi-\frac12\approx0.0895"),
  ("Parseval's identity",'パーセバルの等式',r"\begin{aligned}\frac1{2\pi}\int_{-\pi}^{\pi}|f|^2&=\frac{a_0^2}4\\&\quad{}+\frac12\sum_{k\ge1}(a_k^2+b_k^2)\end{aligned}")],
 r"For the sawtooth \(f(x)=x\), \(b_k=\frac{2(-1)^{k+1}}k\) and \(\frac1{2\pi}\int x^2\,dx=\frac{\pi^2}3\), so \(\frac{\pi^2}3=\frac12\sum\frac4{k^2}\), that is \(\sum\frac1{k^2}=\frac{\pi^2}6\). With \(N=10\) the captured energy is \(2\sum_{k\le10}k^{-2}\approx3.0998\) of \(3.2899\), a mean square error of \(0.190\), and the overshoot next to \(x=\pi\) is still about \(0.09\times2\pi\approx0.56\).",
 r"のこぎり波 \(f(x)=x\) では \(b_k=\frac{2(-1)^{k+1}}k\)、\(\frac1{2\pi}\int x^2\,dx=\frac{\pi^2}3\) なので、\(\frac{\pi^2}3=\frac12\sum\frac4{k^2}\)、つまり \(\sum\frac1{k^2}=\frac{\pi^2}6\) です。\(N=10\) で取り込まれるエネルギーは \(3.2899\) のうち \(2\sum_{k\le10}k^{-2}\approx3.0998\) で、平均2乗誤差は \(0.190\) ですが、\(x=\pi\) の隣の行き過ぎは依然として約 \(0.09\times2\pi\approx0.56\) です。",
 r"Mean square convergence says nothing about the error at any one point, and uniform error bounds need continuity. For a continuous, piecewise smooth \(f\), such as the triangle wave, \(\sum|a_k|+|b_k|<\infty\) and the series converges uniformly.",
 r"平均2乗収束は、個々の点での誤差については何も言いません。一様な誤差の評価には連続性が必要です。三角波のように連続で区分的に滑らかな \(f\) では \(\sum|a_k|+|b_k|<\infty\) となり、級数は一様収束します。",
 'How can the mean square error tend to zero while the overshoot does not?','行き過ぎは消えないのに、平均2乗誤差が0に近づくのはどうしてですか？',
 r"The overshoot has fixed height but lives on an interval of width about \(\pi/N\) next to the jump, so its contribution to \(\int|f-S_Nf|^2\) is of order \(1/N\) and vanishes.",r"行き過ぎの高さは一定ですが、それが生じるのは跳躍の隣の幅およそ \(\pi/N\) の区間だけなので、\(\int|f-S_Nf|^2\) への寄与は \(1/N\) 程度で、消えていきます。",
 [['fn',r'Function \(f\)',r'関数 \(f\)',0,2,1,1,[['Square','矩形波'],['Sawtooth','のこぎり波'],['Triangle','三角波']]],p('N',r'Frequency cutoff \(N\)',r'周波数の上限 \(N\)',1,40,1,10)])
lab(t,'fa-dft','6. The discrete Fourier transform and the FFT','6. 離散フーリエ変換と FFT',
 r"""A computer never sees a function, only \(n\) samples \(x_0,\dots,x_{n-1}\). Their discrete Fourier transform is \(X_k=\sum_{j=0}^{n-1}x_je^{-2\pi ijk/n}\) for \(k=0,\dots,n-1\), and it is inverted by \(x_j=\frac1n\sum_kX_ke^{2\pi ijk/n}\): the vectors \((e^{2\pi ijk/n})_j\) are orthogonal, each of squared length \(n\), so \(\sum|X_k|^2=n\sum|x_j|^2\), the discrete Parseval identity.

Try: Set the cosine to a whole number of cycles and count the lines, then try a fraction and watch the energy leak.

Bin \(k\) means \(k\) cycles per block. A cosine that completes a whole number \(f\) of cycles produces exactly two lines, at \(k=f\) and \(k=n-f\), each of height \(n/2\); bins above \(n/2\) mirror those below, because \(X_{n-k}=\overline{X_k}\) for real data.

When \(f\) is not a whole number the energy leaks into every bin. The reason is visible in the top panel: the DFT treats the block as one period, and the periodic extension has a jump at the seam, with the slowly decaying spectrum of any jump. Multiplying by a window such as the Hann window \(\frac12-\frac12\cos(2\pi j/n)\) tapers the seam away and cuts the far leakage, at the cost of a wider peak.

Computing \(X\) from the definition takes \(n^2\) multiplications. The fast Fourier transform, published by Cooley and Tukey in 1965 and known to Gauss in 1805, splits the sum into even and odd samples, \(X_k=E_k+e^{-2\pi ik/n}O_k\), two transforms of half the length. Repeating the split \(\log_2n\) times gives the butterfly diagram below, with \(\frac n2\log_2n\) multiplications in all. For a million samples that is about \(10^7\) instead of \(10^{12}\), the difference between instant and hours.""",
 r"""計算機が見るのは関数ではなく、\(n\) 個の標本 \(x_0,\dots,x_{n-1}\) だけです。その離散フーリエ変換は \(k=0,\dots,n-1\) について \(X_k=\sum_{j=0}^{n-1}x_je^{-2\pi ijk/n}\) で、逆変換は \(x_j=\frac1n\sum_kX_ke^{2\pi ijk/n}\) です。ベクトル \((e^{2\pi ijk/n})_j\) は互いに直交し、長さの2乗はどれも \(n\) なので、離散版のパーセバルの等式 \(\sum|X_k|^2=n\sum|x_j|^2\) が成り立ちます。

試す：余弦波を整数周期にして線の数を数え、次に端数のある周期にしてエネルギーが漏れる様子を見てください。

ビン \(k\) は区間あたり \(k\) 周期を意味します。ちょうど整数 \(f\) 周期をなす余弦波は、\(k=f\) と \(k=n-f\) にそれぞれ高さ \(n/2\) のちょうど2本の線を生みます。実数のデータでは \(X_{n-k}=\overline{X_k}\) なので、\(n/2\) より上のビンは下のビンの鏡像です。

\(f\) が整数でなければ、エネルギーはすべてのビンに漏れます。理由は上の図に見えています。DFT は区間を1周期として扱い、その周期的な延長は継ぎ目で跳ぶので、跳躍のもつゆっくり減衰するスペクトルが現れるのです。ハン窓 \(\frac12-\frac12\cos(2\pi j/n)\) のような窓関数を掛けると継ぎ目がなだらかに消え、遠くへの漏れが減りますが、そのぶん山は広くなります。

定義どおりに \(X\) を計算すると \(n^2\) 回の掛け算が必要です。1965年にクーリーとテューキーが発表し、1805年にはガウスも知っていた高速フーリエ変換は、和を偶数番目と奇数番目の標本に分け、\(X_k=E_k+e^{-2\pi ik/n}O_k\) と半分の長さの2つの変換にします。この分割を \(\log_2n\) 回繰り返すと下のバタフライ図になり、掛け算は全部で \(\frac n2\log_2n\) 回です。100万個の標本なら \(10^{12}\) 回ではなく約 \(10^7\) 回で、一瞬か何時間かの違いです。""",
 [('Discrete Fourier transform','離散フーリエ変換',r"X_k=\sum_{j=0}^{n-1}x_j\,e^{-2\pi ijk/n}"),
  ('Inverse transform','逆変換',r"x_j=\frac1n\sum_{k=0}^{n-1}X_k\,e^{2\pi ijk/n}"),
  ('FFT step','FFT の一段',r"\begin{aligned}X_k&=E_k+e^{-2\pi ik/n}O_k\\X_{k+n/2}&=E_k-e^{-2\pi ik/n}O_k\end{aligned}")],
 r"For \(n=16\) and \(f=3\): \(|X_3|=|X_{13}|=8\) and every other bin is \(0\), and \(\sum|x_j|^2=8=\frac1{16}(64+64)\). At \(f=3.5\) the largest bins are \(k=3\) and \(4\), about \(5.0\) and \(5.2\), and about \(18\%\) of the energy lies outside the bins next to \(f\). For \(n=2^{20}\) the FFT needs \(10\,485\,760\) multiplications against \(1.1\times10^{12}\).",
 r"\(n=16\)、\(f=3\) では \(|X_3|=|X_{13}|=8\) で、ほかのビンはすべて \(0\) です。また \(\sum|x_j|^2=8=\frac1{16}(64+64)\) です。\(f=3.5\) では最大のビンは \(k=3\) と \(4\) で約 \(5.0\) と \(5.2\) になり、エネルギーの約 \(18\%\) が \(f\) の隣のビンの外にあります。\(n=2^{20}\) では FFT の掛け算は \(1.1\times10^{12}\) 回に対して \(10\,485\,760\) 回です。",
 r"The DFT assumes the block repeats. Leakage is not noise in the signal but the price of cutting it to a finite block; windows trade leakage for resolution. The radix-2 FFT shown needs \(n=2^m\); other factorizations handle any \(n\).",
 r"DFT は区間が繰り返すと仮定しています。漏れは信号の雑音ではなく、信号を有限の区間に切った代償で、窓関数は漏れと分解能を交換します。ここで示した基数2の FFT は \(n=2^m\) を必要としますが、別の因数分解を使えば任意の \(n\) を扱えます。",
 'Why does a non-integer number of cycles spread over every bin?','周期が整数個でないと、すべてのビンに広がるのはなぜですか？',
 r"The DFT treats the block as one period of a periodic signal. With a non-integer number of cycles that periodic signal jumps at the seam, and a jump has Fourier coefficients that decay only like \(1/k\).",r"DFT は区間を周期的な信号の1周期として扱います。周期が整数個でないと、その周期的な信号は継ぎ目で跳び、跳躍のフーリエ係数は \(1/k\) のようにしか減衰しないからです。",
 [['logn',r'Block length \(n\)',r'区間の長さ \(n\)',3,6,1,4,[['8','8'],['16','16'],['32','32'],['64','64']]],p('freq',r'Cycles per block \(f\)',r'区間あたりの周期数 \(f\)',0,12,.25,3),['win','Window','窓関数',0,1,1,0,[['Rectangular','矩形'],['Hann','ハン']]]])
t=topic('dynamical-systems','Dynamical systems: stability and chaos','力学系：安定性とカオス',r"""A dynamical system is a rule that moves a state forward in time: a differential equation \(\dot{\mathbf x}=\mathbf f(\mathbf x)\) for continuous time or a map \(x_{n+1}=f(x_n)\) for discrete steps. Instead of solving it in closed form, which is rarely possible, the theory asks qualitative questions.

Where are the equilibria, and does a small push die out or grow? Near a hyperbolic equilibrium the linearization answers this completely (Hartman and Grobman), and the eigenvalues of the Jacobian sort equilibria into nodes, spirals and saddles. Lyapunov functions decide stability without solving anything.

In the plane, a bounded trajectory that avoids equilibria must approach a periodic orbit (Poincaré and Bendixson), which is why oscillators such as van der Pol's settle onto limit cycles. As parameters change, equilibria are born, collide and lose stability in bifurcations, and in three dimensions or in maps the long-run motion can become chaotic: bounded, aperiodic and sensitive to its starting point, as in the logistic map and the Lorenz attractor.""",r"""力学系とは、状態を時間とともに先へ進める規則のことです。連続時間なら微分方程式 \(\dot{\mathbf x}=\mathbf f(\mathbf x)\)、離散的な段階なら写像 \(x_{n+1}=f(x_n)\) で表されます。閉じた形で解くことはほとんどできないので、理論は定性的な問いを立てます。

平衡点はどこにあり、小さく押したときに揺れは消えるのか、育つのか。双曲型の平衡点の近くでは線形化がこれに完全に答え（ハートマンとグロブマン）、ヤコビ行列の固有値が平衡点を結節点・渦状点・鞍点に分類します。リャプノフ関数を使えば、何も解かずに安定性が決まります。

平面では、平衡点を避けて有界にとどまる軌道は周期軌道に近づかなければならず（ポアンカレとベンディクソン）、ファン・デル・ポールの振動子のような系がリミットサイクルに落ち着くのはそのためです。パラメータを変えると、平衡点は分岐の中で生まれ、衝突し、安定性を失います。3次元の流れや写像では、長期的な運動がカオスになることがあります。有界で周期をもたず、出発点に鋭敏に依存する運動で、ロジスティック写像やローレンツ・アトラクタがその例です。""",'analysis','Derivatives, eigenvalues of 2 by 2 matrices and elementary differential equations','微分、2次正方行列の固有値、初歩的な微分方程式','MIT OpenCourseWare · Nonlinear Dynamics: Chaos','https://ocw.mit.edu/courses/12-006j-nonlinear-dynamics-chaos-fall-2022/')
lab(t,'phase','1. A spiral in phase space','1. 相空間のらせん',
 r"""The simplest system that both rotates and grows or decays is \(\dot x=ax-y,\ \dot y=x+ay\). Writing \(z=x+iy\) turns it into the single complex equation \(\dot z=(a+i)z\), whose solution is \(z(t)=e^{(a+i)t}z(0)\): the point turns at unit angular speed while its distance from the origin is multiplied by \(e^{at}\).

Try: Drag the gold point to change \(z(0)\) and watch the shape stay the same up to rotation and scale, as linearity requires.

The matrix of the system has eigenvalues \(a\pm i\), and this is the general picture for any real \(2\times2\) system with complex eigenvalues \(\alpha\pm i\beta\): in suitable coordinates the motion is rotation at rate \(\beta\) combined with scaling at rate \(\alpha\). The imaginary part only sets how fast the spiral turns. The real part alone decides stability: for \(a<0\) every solution spirals into the origin, which is asymptotically stable; for \(a>0\) every solution spirals out; at \(a=0\) the orbits are closed circles.

The arrows are the vector field, the velocity at each point, and a trajectory is a curve tangent to them everywhere. The right panel shows the same motion against time: \(x(t)\) and \(y(t)\) oscillate a quarter period apart inside the envelope \(\pm|z(0)|e^{at}\).""",
 r"""回転しながら増大または減衰する最も簡単な系は \(\dot x=ax-y,\ \dot y=x+ay\) です。\(z=x+iy\) とおくと1つの複素方程式 \(\dot z=(a+i)z\) になり、解は \(z(t)=e^{(a+i)t}z(0)\) です。点は単位角速度で回り、原点からの距離は \(e^{at}\) 倍されます。

試す：金色の点をドラッグして \(z(0)\) を変えると、線形性の要求どおり、形は回転と拡大縮小を除いて変わりません。

この系の行列の固有値は \(a\pm i\) で、これは複素固有値 \(\alpha\pm i\beta\) をもつ実 \(2\times2\) 系の一般的な姿です。適当な座標では、運動は速さ \(\beta\) の回転と速さ \(\alpha\) の拡大縮小の組み合わせになります。虚部はらせんが回る速さを決めるだけです。安定性を決めるのは実部だけで、\(a<0\) ではすべての解が原点に巻き込まれ、原点は漸近安定です。\(a>0\) ではすべての解が外へ巻き出し、\(a=0\) では軌道は閉じた円になります。

矢印はベクトル場、つまり各点での速度で、軌道はいたるところでそれに接する曲線です。右の図は同じ運動を時間に対して示し、\(x(t)\) と \(y(t)\) は包絡線 \(\pm|z(0)|e^{at}\) の内側で4分の1周期ずれて振動します。""",
 [('System','系',r"\begin{aligned}\dot x&=ax-y\\\dot y&=x+ay\end{aligned}"),
  ('Solution','解',r"z(t)=e^{(a+i)t}z(0)"),
  ('Eigenvalues','固有値',r"\lambda=a\pm i")],
 r"At \(a=-0.2\) the radius is multiplied by \(e^{-0.2t}\), so after one turn, \(t=2\pi\), it has fallen to \(e^{-0.4\pi}\approx0.285\) of its value. Starting from \(z(0)=1\), the point is back on the positive \(x\)-axis at \(x\approx0.285\), and after three turns at \(0.285^3\approx0.023\). The decay per turn depends only on the ratio of real to imaginary part, \(e^{2\pi a/\beta}\).",
 r"\(a=-0.2\) では半径が \(e^{-0.2t}\) 倍になるので、1周した \(t=2\pi\) では元の \(e^{-0.4\pi}\approx0.285\) 倍に減ります。\(z(0)=1\) から出発すると、点は \(x\approx0.285\) で正の \(x\) 軸に戻り、3周後には \(0.285^3\approx0.023\) です。1周あたりの減衰は実部と虚部の比だけで決まり、\(e^{2\pi a/\beta}\) です。",
 r"A center at \(a=0\) is stable but not asymptotically stable: nearby solutions stay nearby but do not approach the origin. It is also fragile, since any small change of \(a\) turns it into a spiral, which is why a center of a linearization says nothing about a nonlinear system.",
 r"\(a=0\) の中心は安定ですが、漸近安定ではありません。近くの解は近くにとどまりますが、原点には近づきません。また壊れやすく、\(a\) を少し変えるだけでらせんになります。線形化が中心であっても非線形系については何もわからないのはこのためです。",
 'What changes sign at the stability threshold?','安定性の境界で何の符号が変わりますか？',
 r"The real parts of the eigenvalues \(a\pm i\): negative real parts give a decaying spiral, positive ones a growing spiral.",
 r"固有値 \(a\pm i\) の実部です。実部が負なら減衰するらせん、正なら増大するらせんになります。",
 [p('a',r'Growth rate \(a\)',r'増大率 \(a\)',-.5,.5,.05,-.2),p('x',r'Initial \(x\)',r'初期 \(x\)',-2,2,.1,1),p('y',r'Initial \(y\)',r'初期 \(y\)',-2,2,.1,0)])
lab(t,'bifurcation','2. A saddle-node bifurcation','2. サドルノード分岐',
 r"""A bifurcation is a qualitative change in the long-run behavior as a parameter passes a critical value. The prototype is \(\dot x=\mu-x^2\), the normal form of the saddle-node, or fold, bifurcation. Equilibria are the zeros of the right-hand side: none for \(\mu<0\), one double zero at \(\mu=0\), and the pair \(x_*=\pm\sqrt\mu\) for \(\mu>0\).

Try: Raise \(\mu\) through zero and watch two equilibria appear where there were none.

Their stability is read from the sign of \(f'(x_*)=-2x_*\): at \(+\sqrt\mu\) the slope is negative, so a small displacement is pushed back, and at \(-\sqrt\mu\) it is positive and displacements grow. On the phase line, the \(x\)-axis of the left panel, the arrows point right wherever the graph is above the axis and left where it is below, and that sign pattern is all a one-dimensional flow can do: trajectories move monotonically toward an equilibrium or off to infinity.

The right panel is the bifurcation diagram, the equilibria plotted against \(\mu\): a parabola lying on its side, stable branch solid and unstable branch dashed, which meet and annihilate at the fold. The same normal form appears whenever a stable and an unstable equilibrium collide, in a buckling beam, a laser threshold or a neuron starting to fire, because near the fold any smooth \(f\) with \(f=f'=0\) and \(f''\neq0\) looks like \(\mu-x^2\) after rescaling.""",
 r"""分岐とは、パラメータが臨界値を通過するときに長期的な振る舞いが質的に変わることです。その原型が \(\dot x=\mu-x^2\) で、サドルノード分岐（折り返し分岐）の標準形です。平衡点は右辺の零点で、\(\mu<0\) では存在せず、\(\mu=0\) では重根が1つ、\(\mu>0\) では \(x_*=\pm\sqrt\mu\) の2つです。

試す：\(\mu\) を \(0\) を越えて大きくし、何もなかったところに二つの平衡点が現れる様子を見てください。

安定性は \(f'(x_*)=-2x_*\) の符号で読みます。\(+\sqrt\mu\) では傾きが負なので小さなずれは押し戻され、\(-\sqrt\mu\) では正なのでずれが育ちます。左の図の \(x\) 軸である相直線では、グラフが軸より上なら矢印は右を、下なら左を向きます。この符号の並びが1次元の流れにできるすべてで、軌道は平衡点へ単調に近づくか、無限遠へ去るかのどちらかです。

右の図は分岐図で、平衡点を \(\mu\) に対して描いたものです。横倒しの放物線になり、安定な枝を実線、不安定な枝を破線で示します。2つの枝は折り返し点で出会って消滅します。安定な平衡点と不安定な平衡点が衝突するときには、たわむ梁、レーザーのしきい値、発火を始める神経細胞など、どこでも同じ標準形が現れます。\(f=f'=0\)、\(f''\neq0\) となる点の近くでは、滑らかな \(f\) はどれも尺度を変えると \(\mu-x^2\) のように見えるからです。""",
 [('Normal form','標準形',r"\dot x=\mu-x^2"),
  ('Equilibria','平衡点',r"x_*=\pm\sqrt\mu\quad(\mu\ge0)"),
  ('Slope at equilibrium','平衡点での傾き',r"f'(x_*)=-2x_*")],
 r"For \(\mu=1\) the equilibria are \(x=\pm1\), with \(f'(1)=-2\) (attracting) and \(f'(-1)=2\) (repelling). Near \(x=1\) a small displacement decays like \(e^{-2t}\). Starting at \(x(0)=0\), the solution is \(x(t)=\tanh t\), which climbs to \(1\); starting at \(x(0)=-1.5\) it decreases and reaches \(-\infty\) in finite time, since \(\dot x\approx-x^2\) for large \(|x|\).",
 r"\(\mu=1\) では平衡点は \(x=\pm1\) で、\(f'(1)=-2\)（吸引的）、\(f'(-1)=2\)（反発的）です。\(x=1\) の近くでは小さなずれは \(e^{-2t}\) のように減衰します。\(x(0)=0\) から出発すると解は \(x(t)=\tanh t\) で、\(1\) まで上がります。\(x(0)=-1.5\) からでは解は減少し、\(|x|\) が大きいと \(\dot x\approx-x^2\) なので、有限時間で \(-\infty\) に達します。",
 r"At \(\mu=0\) the equilibrium attracts from only one side. A zero derivative alone does not classify stability: the sign of the next nonzero term decides.",
 r"\(\mu=0\) の平衡点は片側からのみ吸引します。微分が \(0\) というだけでは安定性は分類できず、次の \(0\) でない項の符号が決めます。",
 r'How many real equilibria exist when \(\mu\) is negative?',r'\(\mu\) が負のとき実平衡点はいくつありますか？',
 r"None, because \(x^2\) cannot equal a negative number.",r"\(0\) 個です。\(x^2\) は負の数と等しくなりません。",
 [p('mu',r'Parameter \(\mu\)',r'パラメータ \(\mu\)',-1,2,.05,1)])
lab(t,'chaos','3. The logistic map and the route to chaos','3. ロジスティック写像とカオスへの道',
 r"""The logistic map \(x_{n+1}=rx_n(1-x_n)\) is a one-line model of a population with limited resources, and it contains most of chaos theory. For \(1<r<3\) every orbit in \((0,1)\) converges to the fixed point \(1-1/r\), whose multiplier \(f'(x_*)=2-r\) has modulus below \(1\).

Try: Raise \(r\) slowly and watch the orbit settle to a point, then double its period, then turn chaotic.

At \(r_1=3\) the multiplier reaches \(-1\) and the fixed point gives way to a stable 2-cycle, at \(r_2=1+\sqrt6\approx3.449\) that cycle doubles to period 4, and the doublings continue at \(r_3\approx3.5441\), \(r_4\approx3.5644\), accumulating at \(r_\infty\approx3.56995\). The gaps shrink geometrically: \((r_n-r_{n-1})/(r_{n+1}-r_n)\to\delta=4.6692\ldots\), Feigenbaum's constant, which is the same for every smooth map with a single quadratic hump, a fact explained by renormalization.

Beyond \(r_\infty\) most parameters give chaos, measured by the Lyapunov exponent \(\lambda=\lim\frac1n\sum\ln|f'(x_k)|\): when \(\lambda>0\), nearby orbits separate like \(e^{\lambda n}\), so an error of \(10^{-6}\) becomes order one after about \(14/\lambda\) steps. The cobweb on the left iterates the map graphically, the middle panel compares two orbits that start a millionth apart, and the orbit diagram below plots the long-run values for every \(r\) with \(\lambda(r)\) beneath it. Periodic windows, such as the period-3 window opening at \(r=1+\sqrt8\approx3.8284\), are dense among the chaotic parameters.""",
 r"""ロジスティック写像 \(x_{n+1}=rx_n(1-x_n)\) は資源に限りのある個体数の1行のモデルですが、カオス理論の大部分を含んでいます。\(1<r<3\) では \((0,1)\) のすべての軌道が不動点 \(1-1/r\) に収束します。その乗数 \(f'(x_*)=2-r\) の絶対値が \(1\) より小さいからです。

試す：\(r\) をゆっくり大きくし、軌道が一点に落ち着き、周期が倍になり、カオスになる様子を見てください。

\(r_1=3\) で乗数が \(-1\) に達すると、不動点は安定な2周期軌道に道を譲ります。\(r_2=1+\sqrt6\approx3.449\) でその周期軌道が倍になって周期4になり、倍化は \(r_3\approx3.5441\)、\(r_4\approx3.5644\) と続いて \(r_\infty\approx3.56995\) に集積します。間隔は等比数列的に縮み、\((r_n-r_{n-1})/(r_{n+1}-r_n)\to\delta=4.6692\ldots\) となります。これがファイゲンバウム定数で、2次の山が1つある滑らかな写像ならどれでも同じ値になります。この事実はくりこみで説明されます。

\(r_\infty\) より先ではほとんどのパラメータでカオスになり、それをリャプノフ指数 \(\lambda=\lim\frac1n\sum\ln|f'(x_k)|\) で測ります。\(\lambda>0\) なら近い軌道は \(e^{\lambda n}\) のように離れるので、\(10^{-6}\) の誤差は約 \(14/\lambda\) ステップで1程度になります。左のクモの巣図は写像を図で反復し、中央の図は100万分の1だけ離れて出発する2つの軌道を比べ、下の軌道図は各 \(r\) での長期的な値を描き、その下に \(\lambda(r)\) を示します。\(r=1+\sqrt8\approx3.8284\) で開く周期3の窓のような周期窓が、カオス的なパラメータの中に稠密に存在します。""",
 [('Logistic map','ロジスティック写像',r"x_{n+1}=rx_n(1-x_n)"),
  ('Lyapunov exponent','リャプノフ指数',r"\lambda=\lim_{n\to\infty}\frac1n\sum_{k<n}\ln|r(1-2x_k)|"),
  ("Feigenbaum's constant",'ファイゲンバウム定数',r"\delta=\lim_{n\to\infty}\frac{r_n-r_{n-1}}{r_{n+1}-r_n}=4.6692\ldots")],
 r"For \(r=2\) the fixed point is \(1/2\) and \(f'(1/2)=0\): it is superstable and most initial values approach it faster than geometrically. For \(r=4\) the substitution \(x=\sin^2\theta\) turns the map into angle doubling, \(\theta\mapsto2\theta\), so \(\lambda=\ln2\approx0.693\) and an initial error of \(10^{-6}\) reaches order one after about \(20\) steps. From the doubling points, \((r_2-r_1)/(r_3-r_2)=0.449/0.0946\approx4.75\), already close to \(\delta\).",
 r"\(r=2\) では不動点は \(1/2\) で \(f'(1/2)=0\) なので超安定であり、ほとんどの初期値は等比数列より速く近づきます。\(r=4\) では置き換え \(x=\sin^2\theta\) により写像は角の2倍写像 \(\theta\mapsto2\theta\) になるので、\(\lambda=\ln2\approx0.693\) であり、\(10^{-6}\) の初期誤差は約 \(20\) ステップで1程度になります。倍化点から \((r_2-r_1)/(r_3-r_2)=0.449/0.0946\approx4.75\) で、すでに \(\delta\) に近い値です。",
 r"A finite orbit is not a proof of chaos, and a computed orbit is only a shadow of a true one. Periodic windows occur inside the complicated parameter region, and the orbit diagram samples finitely many \(r\).",
 r"有限の軌道はカオスの証明ではなく、計算された軌道は真の軌道の影にすぎません。複雑なパラメータ領域の中にも周期窓があり、軌道図は有限個の \(r\) を標本化しています。",
 r'Does \(r>3\) always imply chaos?',r'\(r>3\) なら必ずカオスですか？',
 r"No. Up to \(r_\infty\approx3.5699\) the attractor is a stable \(2^n\)-cycle, and stable periodic windows also occur beyond it.",r"いいえ。\(r_\infty\approx3.5699\) まではアトラクタは安定な \(2^n\) 周期軌道で、それより先にも安定な周期窓が現れます。",
 [p('r',r'Parameter \(r\)',r'パラメータ \(r\)',2,4,.01,3.8),p('x',r'Initial value \(x_0\)',r'初期値 \(x_0\)',.05,.9,.01,.2)])
lab(t,'ds-linearize','4. Linearization: classifying equilibria','4. 線形化：平衡点の分類',
 r"""Near an equilibrium \(\mathbf x_*\) of \(\dot{\mathbf x}=\mathbf f(\mathbf x)\), write \(\mathbf x=\mathbf x_*+\mathbf u\) and expand: \(\dot{\mathbf u}=A\mathbf u+O(|\mathbf u|^2)\), where \(A=D\mathbf f(\mathbf x_*)\) is the Jacobian. In the plane the eigenvalues of \(A\) are the roots of \(\lambda^2-\tau\lambda+\Delta=0\) with \(\tau=\operatorname{tr}A\) and \(\Delta=\det A\), so two numbers classify the linear flow.

Try: Here the full system is \(\dot{\mathbf x}=A\mathbf x-\varepsilon|\mathbf x|^2\mathbf x\). Drag the gold point across the regions, and set \(\tau=0\) with \(\varepsilon\neq0\) to watch a linear center become a slow spiral.

If \(\Delta<0\) the eigenvalues are real with opposite signs: a saddle, with one stable and one unstable direction. If \(\Delta>0\) and \(\tau^2>4\Delta\) they are real with the sign of \(\tau\): a node, stable for \(\tau<0\). If \(\tau^2<4\Delta\) they are complex, \(\tfrac\tau2\pm i\sqrt{\Delta-\tau^2/4}\): a spiral, stable for \(\tau<0\). The parabola \(\Delta=\tau^2/4\) separates nodes from spirals, and the half-line \(\tau=0,\ \Delta>0\) holds the centers.

When does the linear picture tell the truth about the nonlinear system? The Hartman–Grobman theorem answers: if no eigenvalue has zero real part (the equilibrium is hyperbolic), there is a homeomorphism of a neighborhood that carries trajectories of the nonlinear flow onto trajectories of \(\dot{\mathbf u}=A\mathbf u\). Saddles stay saddles and stable spirals stay stable. At a center or when \(\Delta=0\) the theorem says nothing, and the higher-order terms decide.""",
 r"""\(\dot{\mathbf x}=\mathbf f(\mathbf x)\) の平衡点 \(\mathbf x_*\) の近くで \(\mathbf x=\mathbf x_*+\mathbf u\) とおいて展開すると、\(\dot{\mathbf u}=A\mathbf u+O(|\mathbf u|^2)\) となります。\(A=D\mathbf f(\mathbf x_*)\) はヤコビ行列です。平面では \(A\) の固有値は \(\lambda^2-\tau\lambda+\Delta=0\) の根で、\(\tau=\operatorname{tr}A\)、\(\Delta=\det A\) です。したがって2つの数で線形の流れが分類できます。

試す：ここでの全体の系は \(\dot{\mathbf x}=A\mathbf x-\varepsilon|\mathbf x|^2\mathbf x\) です。金色の点を領域から領域へドラッグし、\(\tau=0\) かつ \(\varepsilon\neq0\) として、線形の中心がゆっくりしたらせんに変わる様子を見てください。

\(\Delta<0\) なら固有値は符号の異なる実数で、安定な方向と不安定な方向を1つずつもつ鞍点です。\(\Delta>0\) かつ \(\tau^2>4\Delta\) なら固有値は \(\tau\) と同じ符号の実数で結節点になり、\(\tau<0\) なら安定です。\(\tau^2<4\Delta\) なら固有値は複素数 \(\tfrac\tau2\pm i\sqrt{\Delta-\tau^2/4}\) で渦状点になり、\(\tau<0\) なら安定です。放物線 \(\Delta=\tau^2/4\) が結節点と渦状点を分け、半直線 \(\tau=0,\ \Delta>0\) に中心が並びます。

線形の描像はいつ非線形系の真の姿を伝えるのでしょうか。答えはハートマン・グロブマンの定理です。実部が \(0\) の固有値がない（平衡点が双曲型である）なら、近傍の同相写像で非線形の流れの軌道を \(\dot{\mathbf u}=A\mathbf u\) の軌道に移せます。鞍点は鞍点のまま、安定渦状点は安定なままです。中心や \(\Delta=0\) ではこの定理は何も言わず、高次の項が決めます。""",
 [('Linearized system','線形化した系',r"\dot{\mathbf u}=A\mathbf u,\quad A=D\mathbf f(\mathbf x_*)"),
  ('Characteristic equation','特性方程式',r"\lambda^2-\tau\lambda+\Delta=0"),
  ('Eigenvalues','固有値',r"\lambda=\tfrac\tau2\pm\sqrt{\tfrac{\tau^2}4-\Delta}")],
 r"The damped pendulum \(\ddot\theta+0.5\dot\theta+\sin\theta=0\) has equilibria at \(\theta=0\) and \(\theta=\pi\). At the bottom the Jacobian is \(\begin{bmatrix}0&1\\-1&-0.5\end{bmatrix}\): \(\tau=-0.5\), \(\Delta=1\), \(\tau^2-4\Delta=-3.75<0\), a stable spiral with eigenvalues \(-0.25\pm0.968i\). At the top it is \(\begin{bmatrix}0&1\\1&-0.5\end{bmatrix}\): \(\Delta=-1\), a saddle. Both are hyperbolic, so the nonlinear pendulum really spirals into the bottom and really has a saddle at the top.",
 r"減衰のある振り子 \(\ddot\theta+0.5\dot\theta+\sin\theta=0\) は \(\theta=0\) と \(\theta=\pi\) に平衡点をもちます。最下点ではヤコビ行列は \(\begin{bmatrix}0&1\\-1&-0.5\end{bmatrix}\) で、\(\tau=-0.5\)、\(\Delta=1\)、\(\tau^2-4\Delta=-3.75<0\) なので、固有値 \(-0.25\pm0.968i\) の安定渦状点です。最上点では \(\begin{bmatrix}0&1\\1&-0.5\end{bmatrix}\) で \(\Delta=-1\)、つまり鞍点です。どちらも双曲型なので、非線形の振り子も本当に最下点へらせんを描いて近づき、最上点は本当に鞍点です。",
 r"Hartman–Grobman gives a topological equivalence, not a smooth one: a node and a star are equivalent, and the theorem keeps the arrangement of orbits but not their exact shape. Its conclusion is local, so it says nothing about where distant trajectories go.",
 r"ハートマン・グロブマンの定理が与えるのは位相的な同値で、滑らかな同値ではありません。結節点と星状点は同値で、定理は軌道の並び方は保ちますが正確な形は保ちません。結論は局所的なので、遠くの軌道がどこへ行くかについては何も言いません。",
 r'Why can a linear center not decide the stability of a nonlinear equilibrium?',r'線形化が中心のとき、非線形の平衡点の安定性が決まらないのはなぜですか？',
 r"Its eigenvalues lie on the imaginary axis, so it is not hyperbolic: arbitrarily small nonlinear terms can make orbits spiral slowly in or out, as the \(\varepsilon\) term does here.",r"固有値が虚軸上にあり双曲型ではないので、どれほど小さな非線形項でも、ここでの \(\varepsilon\) の項のように軌道をゆっくり内側にも外側にもらせんさせられるからです。",
 [p('tau',r'Trace \(\tau\)',r'跡 \(\tau\)',-3,3,.1,-.6),p('det',r'Determinant \(\Delta\)',r'行列式 \(\Delta\)',-2,3,.1,1.2),p('eps',r'Cubic term \(\varepsilon\)',r'3次の項 \(\varepsilon\)',-1,1,.1,0)])
lab(t,'ds-vdp','5. Lyapunov functions and limit cycles','5. リャプノフ関数とリミットサイクル',
 r"""Linearization is local. Lyapunov's second method decides stability on a whole region without solving anything: find a function \(V\ge0\), zero only at the equilibrium, that does not increase along trajectories, \(\dot V=\nabla V\cdot\mathbf f\le0\). Then the equilibrium is stable, and if \(\dot V<0\) away from it, or \(\dot V\le0\) and no trajectory other than the equilibrium stays where \(\dot V=0\) (LaSalle), it is asymptotically stable with every sublevel set of \(V\) inside its basin.

Try: Change \(\mu\) and watch where trajectories end: at the origin when it is negative, on the limit cycle when it is positive.

Van der Pol's oscillator \(\ddot x-\mu(1-x^2)\dot x+x=0\), first written for a triode circuit, shows both sides. With \(V=\tfrac12(x^2+\dot x^2)\) one finds \(\dot V=\mu(1-x^2)\dot x^2\): for \(\mu<0\) it is \(\le0\) on the strip \(|x|<1\), so the unit disc is trapped and the origin attracts it. For \(\mu>0\) the damping is negative for small \(|x|\) and positive for large \(|x|\): energy is pumped in near the origin and drained far out.

The Poincaré–Bendixson theorem turns this into a periodic orbit: a trajectory of a planar flow that stays in a closed bounded region containing no equilibrium has a periodic orbit as its limit set. Here the region is an annulus whose inner edge is the unit disc, which every trajectory leaves, and whose outer edge is a large closed curve that every trajectory enters. The cycle is unique and attracting (Liénard's theorem). For small \(\mu\) it is nearly the circle of radius \(2\), and for large \(\mu\) it becomes a relaxation oscillation: slow drifts along the branches of the cubic \(F(x)=x^3/3-x\) in Liénard's coordinates, broken by fast jumps.""",
 r"""線形化は局所的です。リャプノフの第2の方法は、何も解かずに領域全体で安定性を決めます。平衡点でだけ \(0\) になる関数 \(V\ge0\) で、軌道に沿って増えない、つまり \(\dot V=\nabla V\cdot\mathbf f\le0\) となるものを見つけます。そうすれば平衡点は安定です。さらに平衡点以外で \(\dot V<0\) であるか、\(\dot V\le0\) で \(\dot V=0\) の集合にとどまる軌道が平衡点だけである（ラサール）なら漸近安定で、\(V\) の各劣位集合が吸引域に含まれます。

試す：\(\mu\) を変え、軌道の行き先を見てください。負なら原点、正ならリミットサイクルです。

三極管回路のために書かれたファン・デル・ポールの振動子 \(\ddot x-\mu(1-x^2)\dot x+x=0\) は、その両面を見せてくれます。\(V=\tfrac12(x^2+\dot x^2)\) とすると \(\dot V=\mu(1-x^2)\dot x^2\) です。\(\mu<0\) なら帯 \(|x|<1\) で \(\le0\) となり、単位円板から軌道は出られず、原点がそれを吸引します。\(\mu>0\) では減衰が \(|x|\) の小さいところで負、大きいところで正になり、原点の近くではエネルギーが注ぎ込まれ、遠くでは吸い取られます。

ポアンカレ・ベンディクソンの定理がこれを周期軌道に結びつけます。平面の流れの軌道が、平衡点を含まない有界閉領域にとどまるなら、その極限集合は周期軌道です。ここでの領域は円環で、内側の縁はすべての軌道が出ていく単位円板、外側の縁はすべての軌道が入ってくる大きな閉曲線です。サイクルはただ1つで吸引的です（リエナールの定理）。\(\mu\) が小さいとほぼ半径 \(2\) の円で、\(\mu\) が大きいと緩和振動になり、リエナール座標での3次曲線 \(F(x)=x^3/3-x\) の枝に沿ったゆっくりした移動が速い跳びで区切られます。""",
 [('Van der Pol equation','ファン・デル・ポール方程式',r"\ddot x-\mu(1-x^2)\dot x+x=0"),
  ('Lyapunov function','リャプノフ関数',r"\begin{aligned}V&=\tfrac12(x^2+\dot x^2)\\\dot V&=\mu(1-x^2)\dot x^2\end{aligned}"),
  ('Period of the cycle','サイクルの周期',r"\begin{aligned}T&\approx2\pi\Big(1+\frac{\mu^2}{16}\Big)&&(\mu\ll1)\\T&\approx(3-2\ln2)\mu&&(\mu\gg1)\end{aligned}")],
 r"For \(\mu=0.3\) averaging gives a cycle of amplitude \(2\) and period \(2\pi(1+0.09/16)\approx6.318\), against \(2\pi\approx6.283\) for the harmonic oscillator; the experiment measures \(6.318\). For \(\mu=5\) the relaxation formula \((3-2\ln2)\mu=8.07\) misses the measured period \(11.6\) badly, and the correction \(7.01\mu^{-1/3}\approx4.10\) brings the estimate to \(12.2\): the asymptotic series converges slowly.",
 r"\(\mu=0.3\) では平均化法により振幅 \(2\)、周期 \(2\pi(1+0.09/16)\approx6.318\) のサイクルが得られます。調和振動子の \(2\pi\approx6.283\) と比べてください。実験での測定値は \(6.318\) です。\(\mu=5\) では緩和振動の式 \((3-2\ln2)\mu=8.07\) は測定された周期 \(11.6\) から大きく外れ、補正 \(7.01\mu^{-1/3}\approx4.10\) を加えると推定値は \(12.2\) になります。漸近級数の収束は遅いのです。",
 r"Poincaré–Bendixson is a theorem about the plane: in three dimensions a bounded trajectory with no equilibrium in its path can wander forever without settling on a cycle, which is how the Lorenz attractor exists. A Lyapunov function proves stability only where its derivative has the right sign, so the basin it certifies may be much smaller than the true one.",
 r"ポアンカレ・ベンディクソンの定理は平面についての定理です。3次元では、平衡点に出会わない有界な軌道がサイクルに落ち着かずに永遠にさまようことがあり、ローレンツ・アトラクタが存在できるのはそのためです。リャプノフ関数が安定性を証明するのは導関数の符号が正しい範囲だけなので、保証される吸引域は本当の吸引域よりずっと小さいことがあります。",
 r'Why can the van der Pol oscillator with \(\mu>0\) not have every trajectory spiral into the origin?',r'\(\mu>0\) のファン・デル・ポール振動子で、すべての軌道が原点に巻き込まれることがないのはなぜですか？',
 r"Near the origin \(\dot V=\mu(1-x^2)\dot x^2\ge0\), so the origin is an unstable spiral: trajectories near it are pushed out, not drawn in.",r"原点の近くでは \(\dot V=\mu(1-x^2)\dot x^2\ge0\) なので、原点は不安定な渦状点であり、近くの軌道は引き込まれずに押し出されるからです。",
 [p('mu',r'Parameter \(\mu\)',r'パラメータ \(\mu\)',-1,5,.1,1.5),p('x',r'Initial \(x\)',r'初期 \(x\)',-3,3,.1,.5),p('y',r'Initial \(\dot x\)',r'初期 \(\dot x\)',-3,3,.1,0)])
lab(t,'ds-lorenz','6. The Lorenz attractor and a Hopf bifurcation','6. ローレンツ・アトラクタとホップ分岐',
 r"""In 1963 Edward Lorenz reduced a model of convection in a layer of fluid heated from below to three equations, \(\dot x=\sigma(y-x)\), \(\dot y=x(r-z)-y\), \(\dot z=xy-bz\), where \(x\) measures the speed of the convection rolls, \(y\) and \(z\) the temperature differences, and \(r\) the heating, a scaled Rayleigh number.

Try: Raise \(r\) past \(24.74\) and watch the trajectory leave the steady rolls and start switching between the two wings.

With his values \(\sigma=10\), \(b=8/3\), the origin, the state of no convection, is globally attracting for \(r<1\). At \(r=1\) it loses stability in a pitchfork bifurcation and two equilibria \(C_\pm=(\pm\sqrt{b(r-1)},\pm\sqrt{b(r-1)},r-1)\) appear, steady rolls turning one way or the other. Their linearization has one negative real eigenvalue and, for \(r>1.346\), a complex pair whose real part rises with \(r\) and crosses zero at \(r_H=\sigma(\sigma+b+3)/(\sigma-b-1)=470/19\approx24.74\). Such a crossing is a Hopf bifurcation, the standard way an equilibrium gives birth to oscillations; here it is subcritical, so no small stable cycle takes over.

Above \(r_H\) every solution is attracted to a bounded set of zero volume, since the divergence of the field is \(-(\sigma+1+b)<0\), yet no equilibrium there is stable, and at the classical \(r=28\) no cycle is either. Solutions loop round one wing, then the other, in an order that looks random, and two that start \(10^{-5}\) apart separate within a few time units: the largest Lyapunov exponent at \(r=28\) is about \(0.906\). Lorenz found order inside by plotting each maximum of \(z\) against the previous one: the points fall on a single tent-shaped curve with slope steeper than \(1\), a one-dimensional map like the logistic map.""",
 r"""1963年、エドワード・ローレンツは下から加熱される流体層の対流のモデルを3つの方程式 \(\dot x=\sigma(y-x)\)、\(\dot y=x(r-z)-y\)、\(\dot z=xy-bz\) に縮約しました。\(x\) は対流ロールの速さ、\(y\) と \(z\) は温度差、\(r\) は加熱の強さ（尺度を変えたレイリー数）です。

試す：\(r\) を \(24.74\) より大きくし、軌道が定常なロールを離れて二つの翼の間を移り始める様子を見てください。

彼の値 \(\sigma=10\)、\(b=8/3\) では、対流のない状態である原点は \(r<1\) で大域的に吸引的です。\(r=1\) で原点はピッチフォーク分岐によって安定性を失い、2つの平衡点 \(C_\pm=(\pm\sqrt{b(r-1)},\pm\sqrt{b(r-1)},r-1)\) が現れます。どちらか一方向に回る定常なロールです。その線形化は負の実固有値を1つもち、\(r>1.346\) では複素固有値の対をもちます。その実部は \(r\) とともに増え、\(r_H=\sigma(\sigma+b+3)/(\sigma-b-1)=470/19\approx24.74\) で \(0\) を横切ります。このような横断がホップ分岐で、平衡点から振動が生まれる標準的な道筋です。ここでは亜臨界なので、小さな安定サイクルが後を継ぐことはありません。

\(r_H\) より上では、場の発散が \(-(\sigma+1+b)<0\) なので、すべての解は体積 \(0\) の有界集合に引き寄せられますが、そこには安定な平衡点はなく、古典的な \(r=28\) では安定なサイクルもありません。解は一方の翼を回ってはもう一方の翼へ移り、その順序はでたらめに見えます。\(10^{-5}\) だけ離れて出発した2つの解は数時間単位のうちに離れ、\(r=28\) での最大リャプノフ指数は約 \(0.906\) です。ローレンツは \(z\) の各極大値を1つ前の極大値に対して描くことで内部の秩序を見つけました。点は傾きが \(1\) より急なテント形の1本の曲線に乗り、ロジスティック写像のような1次元写像になります。""",
 [('Lorenz equations','ローレンツ方程式',r"\begin{aligned}\dot x&=\sigma(y-x)\\\dot y&=x(r-z)-y\\\dot z&=xy-bz\end{aligned}"),
  ('Steady rolls','定常なロール',r"C_\pm=\bigl(\pm\sqrt{b(r-1)},\pm\sqrt{b(r-1)},r-1\bigr)"),
  ('Hopf bifurcation','ホップ分岐',r"r_H=\frac{\sigma(\sigma+b+3)}{\sigma-b-1}")],
 r"At \(r=28\), \(C_\pm=(\pm8.485,\pm8.485,27)\). The eigenvalues there solve \(\lambda^3+\tfrac{41}3\lambda^2+\tfrac{304}3\lambda+1440=0\): \(\lambda_1\approx-13.85\) and \(\lambda_{2,3}\approx0.094\pm10.19i\). The positive real part makes \(C_\pm\) unstable spirals, and the imaginary part gives the period of a loop round a wing, about \(2\pi/10.19\approx0.62\). Volumes shrink by the factor \(e^{-41t/3}\), so after one time unit a blob of initial conditions has a millionth of its volume.",
 r"\(r=28\) では \(C_\pm=(\pm8.485,\pm8.485,27)\) です。そこでの固有値は \(\lambda^3+\tfrac{41}3\lambda^2+\tfrac{304}3\lambda+1440=0\) の解で、\(\lambda_1\approx-13.85\)、\(\lambda_{2,3}\approx0.094\pm10.19i\) です。正の実部により \(C_\pm\) は不安定な渦状点になり、虚部から翼を1周する周期が約 \(2\pi/10.19\approx0.62\) とわかります。体積は \(e^{-41t/3}\) 倍に縮むので、1時間単位の後には初期条件の塊の体積は100万分の1になります。",
 r"The attractor is drawn from one numerical solution. Over long times the computed orbit is not the true orbit from that starting point, though by the shadowing property it stays close to some true orbit; that the attractor is genuinely chaotic was proved only in 2002, by Warwick Tucker with a computer-assisted proof. Coordinates are scaled by \(1/10\) in the view.",
 r"アトラクタは1本の数値解から描いています。長い時間の後では、計算された軌道はその出発点からの真の軌道ではありませんが、シャドーイング性によってある真の軌道の近くにとどまります。アトラクタが本当にカオス的であることは、2002年にウォリック・タッカーが計算機援用証明で初めて証明しました。図では座標を \(1/10\) に縮めています。",
 r'At which value of \(r\) do the equilibria \(C_\pm\) lose their stability, for \(\sigma=10,\ b=8/3\)?',r'\(\sigma=10,\ b=8/3\) のとき、平衡点 \(C_\pm\) が安定性を失うのは \(r\) がいくつのときですか？',
 r"At the Hopf point \(r_H=\sigma(\sigma+b+3)/(\sigma-b-1)=470/19\approx24.74\), where the real part of the complex pair of eigenvalues crosses zero.",r"ホップ点 \(r_H=\sigma(\sigma+b+3)/(\sigma-b-1)=470/19\approx24.74\) で、ここで複素固有値の対の実部が \(0\) を横切ります。",
 [p('r',r'Heating \(r\)',r'加熱の強さ \(r\)',.5,40,.5,28)])
t=topic('optimization','Optimization: the geometry of the best choice','最適化：最良の選択の幾何',r"""Optimization looks for the best point among those allowed: the lowest cost, the shortest time, the best fit of a model to data. Its geometry is simple to state.

At an unconstrained minimum of a smooth function the gradient vanishes and the surface curves upward; on a boundary the gradient need not vanish, but it must be perpendicular to the wall, balanced by the forces of the active constraints. Lagrange multipliers measure those forces, and they double as prices: each says how fast the optimal value changes when its constraint is relaxed. The Karush–Kuhn–Tucker conditions collect these facts for inequality constraints, and for convex problems, where every chord of the objective lies above its graph and the feasible set has no dents, they are not only necessary but sufficient, so a local check certifies a global answer.

Algorithms turn the geometry into steps. Gradient descent walks downhill and is slowed by ill conditioning, when the valley is far steeper across than along. Newton's method fits a quadratic model at each point and jumps to its minimum, so near the answer the number of correct digits doubles every step. Momentum, the heavy-ball method, lets each step remember the last and cuts the cost of a narrow valley from \(\kappa\) to \(\sqrt\kappa\).

The experiments follow gradient descent on an ill-conditioned bowl, slide a constraint across circular contours, read off shadow prices from the dual function, drag a quadratic across a polygon to watch the KKT conditions switch on, race Newton against gradient descent on a 3D surface, and give gradient descent momentum.""",r"""最適化は、許された点の中から最良の点を探します。最も安い費用、最も短い時間、データへの最もよいモデルの当てはまりなどです。その幾何は簡単に述べられます。

滑らかな関数の制約のない最小点では勾配が \(0\) になり、曲面は上に曲がっています。境界の上では勾配は \(0\) でなくてもよいのですが、壁に垂直でなければならず、効いている制約の力と釣り合います。ラグランジュ乗数はその力を測り、価格の役目も果たします。それぞれが、対応する制約を緩めたときに最適値がどれだけ速く変わるかを表すのです。カルーシュ・クーン・タッカー条件は、不等式制約についてこれらをまとめたものです。凸な問題、つまり目的関数のどの弦もグラフの上にあり、実行可能集合にへこみがない問題では、この条件は必要なだけでなく十分でもあるので、局所的な確認で大域的な答えが保証されます。

アルゴリズムは幾何をステップに変えます。勾配降下法は坂を下り、谷が縦より横に非常に急な悪条件のときに遅くなります。ニュートン法は各点で2次モデルを当てはめてその最小点に跳ぶので、答えの近くでは正しい桁数が毎回倍になります。慣性を加えた重い球の方法は、各ステップに前のステップを覚えさせ、細い谷の費用を \(\kappa\) から \(\sqrt\kappa\) に下げます。

実験では、悪条件の鉢で勾配降下法を追い、円の等高線の上で制約を動かし、双対関数から影の価格を読み取り、多角形の上で2次関数を動かして KKT 条件が働き出す様子を見て、3D の曲面でニュートン法と勾配降下法を競わせ、勾配降下法に慣性を与えます。""",'applications','Derivatives, vectors, and matrices','微分・ベクトル・行列','Boyd and Vandenberghe · Convex Optimization','https://stanford.edu/~boyd/cvxbook/')
lab(t,'descent','1. Gradient descent and conditioning','1. 勾配降下法と条件数',
 r"""Gradient descent repeats the simplest rule there is: step against the gradient, \(x_{n+1}=x_n-\eta\nabla f(x_n)\). Its behavior is clearest on the quadratic bowl \(f=\tfrac12(x^2+\kappa y^2)\), whose curvatures are \(1\) and \(\kappa\). Because the gradient is \((x,\kappa y)\), each coordinate is simply multiplied every step, \(x\) by \(1-\eta\) and \(y\) by \(1-\eta\kappa\).

Try: Drag the start on the 3D graph or on the contours and change \(\kappa\) and \(\eta\).

Both factors must be smaller than \(1\) in size, so the step must satisfy \(\eta<2/\kappa\): the steepest direction sets the speed limit for the whole problem. With such a small step, the shallow direction crawls, shrinking only by \(1-\eta\) per step. The best compromise balances the two factors, \(\eta=2/(1+\kappa)\), and gives the rate \(\rho=(\kappa-1)/(\kappa+1)\), which approaches \(1\) as the condition number \(\kappa\) grows. When \(1-\eta\kappa\) is negative, the \(y\)-coordinate flips sign each step and the path zigzags across the valley.

The lower panel plots \(f\) on a log scale, where the iterates fall along a straight line of slope \(2\log_{10}\rho\). The dashed Newton step, which divides the gradient by the curvature, reaches this quadratic minimum in one move.""",
 r"""勾配降下法は最も簡単な規則、勾配と逆向きに進む \(x_{n+1}=x_n-\eta\nabla f(x_n)\) を繰り返します。その振る舞いは、曲率が \(1\) と \(\kappa\) の2次の鉢 \(f=\tfrac12(x^2+\kappa y^2)\) で最もよく分かります。勾配は \((x,\kappa y)\) なので、各座標は毎ステップ単に掛けられるだけで、\(x\) は \(1-\eta\) 倍、\(y\) は \(1-\eta\kappa\) 倍です。

試す：3D のグラフか等高線の上で始点をドラッグし、\(\kappa\) と \(\eta\) を変えてください。

両方の倍率の絶対値が \(1\) より小さくなければならないので、刻み幅は \(\eta<2/\kappa\) を満たす必要があります。最も急な方向が問題全体の速度制限を決めるのです。それほど小さな刻み幅では、緩やかな方向は毎ステップ \(1-\eta\) 倍にしか縮まず、のろのろと進みます。最良の妥協は2つの倍率を釣り合わせる \(\eta=2/(1+\kappa)\) で、速さは \(\rho=(\kappa-1)/(\kappa+1)\) です。条件数 \(\kappa\) が大きくなると、これは \(1\) に近づきます。\(1-\eta\kappa\) が負のときは \(y\) 座標が毎回符号を変え、経路は谷を横切ってジグザグします。

下の図は \(f\) を対数目盛で描き、反復点は傾き \(2\log_{10}\rho\) の直線に沿って下がります。破線のニュートンステップは勾配を曲率で割るので、この2次関数の最小点に一度で到達します。""",
 [('Function','関数',r"f(x,y)=\tfrac12(x^2+\kappa y^2)"),
  ('One step','一ステップ',r"\begin{aligned}x_{n+1}&=(1-\eta)x_n\\y_{n+1}&=(1-\eta\kappa)y_n\end{aligned}"),
  ('Convergence rate','収束率',r"\rho=\max(|1-\eta|,|1-\eta\kappa|)")],
 r"For \(\kappa=4\), constant-step gradient descent converges when \(0<\eta<0.5\). The step \(\eta=2/(1+\kappa)=0.4\) gives the factors \(0.6\) and \(-0.6\), so \(\rho=0.6\) and \(f\) falls by \(\rho^2=0.36\) per step: below \(10^{-6}\) of its start after \(14\) steps.",
 r"\(\kappa=4\) では、一定刻みの勾配降下法は \(0<\eta<0.5\) で収束します。刻み幅 \(\eta=2/(1+\kappa)=0.4\) では倍率が \(0.6\) と \(-0.6\) になるので \(\rho=0.6\) で、\(f\) は毎ステップ \(\rho^2=0.36\) 倍になります。\(14\) ステップで初めの \(10^{-6}\) 未満になります。",
 r"Newton's one-step result is special to a quadratic with an invertible Hessian. On other functions Newton's method needs several steps, and far from the minimum it needs a line search.",
 r"ニュートン法が1ステップで済むのは、ヘッセ行列が可逆な2次関数に特有のことです。他の関数では何ステップかかかり、最小点から遠いところでは直線探索が必要です。",
 'Why can increasing the step size make progress worse?','刻み幅を大きくすると、かえって進みが悪くなることがあるのはなぜですか？',
 r"The factor \(1-\eta\kappa\) on the steep coordinate grows in size with \(\eta\); once it passes \(-1\) the errors are amplified instead of damped.",r"急な座標の倍率 \(1-\eta\kappa\) の絶対値は \(\eta\) とともに大きくなり、\(-1\) を越えると誤差は減衰せずに増幅されるからです。",
 [p('k',r'Condition number \(\kappa\)',r'条件数 \(\kappa\)',1,10,1,4),p('eta',r'Step size \(\eta\)',r'刻み幅 \(\eta\)',0.02,0.8,0.02,0.2)])
lab(t,'constraint','2. Moving the constraint','2. 制約を動かす',
 r"""Minimize \(f=x^2+y^2\), the squared distance from the origin, subject to the constraint \(x+y=b\). On the left, the constraint is a line crossing the circular contours of \(f\). Slide a trial point along it and the contour through it shrinks until it just touches the line; that is the optimum.

Try: Slide the trial point along the line until the contour through it just touches the line.

A tangent contour has its normal, \(\nabla f\), perpendicular to the line, so \(\nabla f\) is parallel to the constraint's own normal \(\nabla(x+y)=(1,1)\). This is the Lagrange condition \(\nabla f=\lambda\nabla g\), and it is why the method of multipliers works: a constrained optimum is a point where no move along the constraint can lower \(f\) to first order. Here \((2x,2y)=\lambda(1,1)\) forces \(x=y\), and the constraint gives \(x_*=y_*=b/2\), \(f_*=b^2/2\) and \(\lambda_*=b\).

In 3D, the constraint is a vertical plane slicing the bowl of \(f\); the slice is a parabola whose lowest point is the optimum, and the gold ring is the tangent contour lifted to the height \(f_*\). Switch to the inequality \(x+y\ge b\). Then the constraint only matters when it excludes the unconstrained minimum at the origin: for \(b\le0\) the origin is feasible, the constraint is inactive and its multiplier is \(0\), which is complementary slackness, one of the KKT conditions of experiment 4.""",
 r"""原点からの距離の2乗 \(f=x^2+y^2\) を、制約 \(x+y=b\) のもとで最小にします。左の図では、制約は \(f\) の円の等高線を横切る直線です。試験点を直線に沿って動かすと、それを通る等高線は直線にちょうど接するまで縮みます。そこが最適点です。

試す：試験点を直線に沿って動かし、それを通る等高線が直線にちょうど接するところを探してください。

接する等高線では法線 \(\nabla f\) が直線に垂直なので、\(\nabla f\) は制約自身の法線 \(\nabla(x+y)=(1,1)\) と平行です。これがラグランジュの条件 \(\nabla f=\lambda\nabla g\) で、乗数法がうまくいく理由です。制約つきの最適点とは、制約に沿ったどの動きでも1次の範囲で \(f\) を下げられない点なのです。ここでは \((2x,2y)=\lambda(1,1)\) から \(x=y\) となり、制約から \(x_*=y_*=b/2\)、\(f_*=b^2/2\)、\(\lambda_*=b\) が得られます。

3D では制約は \(f\) の鉢を切る鉛直な平面で、切り口は放物線、その最低点が最適点です。金色の輪は接する等高線を高さ \(f_*\) まで持ち上げたものです。不等式 \(x+y\ge b\) に切り替えてください。すると制約が意味をもつのは、原点にある制約なしの最小点を除外するときだけです。\(b\le0\) では原点が実行可能で、制約は効いておらず乗数は \(0\) です。これは相補性条件で、実験4の KKT 条件の1つです。""",
 [('Problem','問題',r"\min_{x+y=b}(x^2+y^2)"),
  ('Optimum','最適点',r"\begin{aligned}x_*&=y_*=b/2\\f_*&=b^2/2\end{aligned}"),
  ('Lagrange condition','ラグランジュの条件',r"\nabla f(x_*)=\lambda_*\nabla(x+y)")],
 r"For \(b=2\) the best point is \((1,1)\), with \(f_*=2\) and \(\lambda_*=2\): indeed \(\nabla f(1,1)=(2,2)=2\cdot(1,1)\). Any other point of the line, such as \((2,0)\), lies on a larger circle, \(f=4\).",
 r"\(b=2\) では最良の点は \((1,1)\) で、\(f_*=2\)、\(\lambda_*=2\) です。実際 \(\nabla f(1,1)=(2,2)=2\cdot(1,1)\) です。直線上の他の点、たとえば \((2,0)\) はより大きな円 \(f=4\) の上にあります。",
 r"The Lagrange condition is necessary, not sufficient: it also holds at constrained maxima and saddles. Here \(f\) is convex and the constraint linear, so the point it finds is the global minimum.",
 r"ラグランジュの条件は必要条件であって十分条件ではありません。制約つきの最大点や鞍点でも成り立ちます。ここでは \(f\) が凸で制約が線形なので、見つかる点が大域的な最小点です。",
 'Why must x and y be equal at the optimum?','最適点で x と y が等しくなければならないのはなぜですか？',
 r"On the line, \(x^2+y^2=b^2/2+(x-y)^2/2\), which is smallest when \(x=y\); equivalently, \(\nabla f=(2x,2y)\) must be parallel to \((1,1)\).",r"直線上では \(x^2+y^2=b^2/2+(x-y)^2/2\) で、これは \(x=y\) のとき最小だからです。同じことですが、\(\nabla f=(2x,2y)\) が \((1,1)\) と平行でなければなりません。",
 [p('b',r'Constraint value \(b\)',r'制約値 \(b\)',-3,3,0.1,2),['kind','Constraint','制約',0,1,1,0,[[r'\(x+y=b\)',r'\(x+y=b\)'],[r'\(x+y\ge b\)',r'\(x+y\ge b\)']]]])
lab(t,'duality','3. Multipliers and sensitivity','3. 乗数と感度',
 r"""A multiplier is a price. For the problem of experiment 2, the optimal value \(f_*(b)=b^2/2\) depends on the constraint level \(b\), and its slope is exactly the multiplier: \(df_*/db=b=\lambda_*\). Relaxing the constraint by a small \(\Delta b\) changes the best cost by about \(\lambda_*\Delta b\), which is why economists call multipliers shadow prices.

Try: Drag \(b\) on the left and \(\lambda\) on the right.

The dual problem turns this into a second optimization. Fix a trial price \(\lambda\), and minimize the Lagrangian \(\mathcal L=x^2+y^2+\lambda(b-x-y)\) with no constraint at all. The minimizer is \(x=y=\lambda/2\), and the minimum value is the dual function \(g(\lambda)=\lambda b-\lambda^2/2\). For every \(\lambda\), \(g(\lambda)\le f_*\): any feasible point makes the penalty term zero, so the unconstrained minimum cannot exceed the constrained one. This is weak duality.

The slope of \(g\) is \(b-\lambda\), the amount by which the Lagrangian's minimizer violates the constraint, so raising the price toward \(b\) pushes the minimizer onto the line. At \(\lambda=b\) the violation vanishes and \(g\) reaches \(f_*\): the duality gap \(f_*-g(\lambda)=(b-\lambda)^2/2\) closes. For convex problems that satisfy a mild regularity condition this strong duality always holds, and it is the basis of linear programming duality.""",
 r"""乗数は価格です。実験2の問題では、最適値 \(f_*(b)=b^2/2\) は制約の水準 \(b\) に依存し、その傾きはちょうど乗数です：\(df_*/db=b=\lambda_*\)。制約を小さな \(\Delta b\) だけ緩めると、最良の費用は約 \(\lambda_*\Delta b\) 変わります。経済学者が乗数を影の価格と呼ぶのはこのためです。

試す：左で \(b\) を、右で \(\lambda\) をドラッグしてください。

双対問題はこれをもう1つの最適化に変えます。試しの価格 \(\lambda\) を固定し、ラグランジアン \(\mathcal L=x^2+y^2+\lambda(b-x-y)\) を制約なしで最小にします。最小点は \(x=y=\lambda/2\) で、最小値が双対関数 \(g(\lambda)=\lambda b-\lambda^2/2\) です。どの \(\lambda\) でも \(g(\lambda)\le f_*\) です。実行可能な点ではペナルティの項が \(0\) になるので、制約なしの最小値が制約つきの最小値を超えることはありません。これが弱双対性です。

\(g\) の傾きは \(b-\lambda\) で、ラグランジアンの最小点が制約を破る量です。価格を \(b\) に向けて上げると、最小点は直線の上へ押されます。\(\lambda=b\) で違反が消え、\(g\) は \(f_*\) に達して、双対ギャップ \(f_*-g(\lambda)=(b-\lambda)^2/2\) が閉じます。穏やかな正則性条件を満たす凸問題では、この強双対性が常に成り立ち、線形計画法の双対性の基礎になっています。""",
 [('Lagrangian','ラグランジアン',r"\mathcal L=x^2+y^2+\lambda(b-x-y)"),
  ('Dual function','双対関数',r"g(\lambda)=\lambda b-\lambda^2/2\le f_*"),
  ('Shadow price','影の価格',r"\lambda_*=b=\frac{df_*}{db}")],
 r"At \(b=2\), the trial price \(\lambda=1\) gives \(g(1)=2-0.5=1.5\), below \(f_*=2\) by the gap \((2-1)^2/2=0.5\). Raising \(b\) by \(0.01\) raises the optimum by about \(\lambda_*\cdot0.01=0.02\).",
 r"\(b=2\) では、試しの価格 \(\lambda=1\) で \(g(1)=2-0.5=1.5\) となり、\(f_*=2\) をギャップ \((2-1)^2/2=0.5\) だけ下回ります。\(b\) を \(0.01\) 上げると、最適値は約 \(\lambda_*\cdot0.01=0.02\) 上がります。",
 r"The sign of a multiplier depends on how the constraint is written, and the sensitivity \(df_*/db=\lambda_*\) is a first-order statement, exact here only because \(f_*\) is a parabola.",
 r"乗数の符号は制約の書き方によります。感度 \(df_*/db=\lambda_*\) は1次の主張で、ここで厳密に成り立つのは \(f_*\) が放物線だからです。",
 r'What is the duality gap at \(\lambda=b\)?',r'\(\lambda=b\) での双対ギャップはいくらですか？',
 r"Zero: the primal minimum and the dual maximum both equal \(b^2/2\).",r"\(0\) です。主問題の最小値と双対問題の最大値はどちらも \(b^2/2\) です。",
 [p('b',r'Constraint value \(b\)',r'制約値 \(b\)',-3,3,0.1,1.5),p('lambda',r'Trial multiplier \(\lambda\)',r'試す乗数 \(\lambda\)',-4,4,0.1,0)])
lab(t,'opt-kkt','4. Convexity and the KKT conditions','4. 凸性と KKT 条件',
 r"""Real constraints are usually inequalities: budgets, capacities, nonnegativity. Minimize \(f=(x-a)^2+\gamma(y-b)^2\) over the polygon cut out by four constraints \(g_i(x)=A_ix-c_i\le0\). At the optimum \(x_*\) some constraints are active, holding with equality, and the rest have slack.

Try: Drag the center \((a,b)\) out of the polygon and watch the optimum stop at an edge or in a corner.

The Karush–Kuhn–Tucker conditions say that there are multipliers \(\mu_i\) with four properties: stationarity, \(-\nabla f(x_*)=\sum\mu_i\nabla g_i(x_*)\); primal feasibility, \(g_i\le0\); dual feasibility, \(\mu_i\ge0\); and complementary slackness, \(\mu_ig_i=0\). Geometrically, the downhill direction \(-\nabla f\) must point out of the polygon, into the cone spanned by the outward normals of the active walls, so no feasible move goes downhill. A multiplier is zero on every wall that is not touching, and positive only when its wall pushes back.

Drag the center \((a,b)\): inside the polygon nothing is active and all \(\mu_i=0\); outside, the optimum slides along an edge with one active constraint or sticks in a corner with two. For a convex problem, where \(f\) is convex and the feasible set is convex, the KKT conditions are also sufficient, so the single KKT point is the global minimum. Choose the saddle shape \(\gamma=-1\) to break convexity: several points then satisfy the KKT conditions, and they are only candidates that must be compared.""",
 r"""現実の制約はたいてい不等式です。予算、容量、非負性などです。4つの制約 \(g_i(x)=A_ix-c_i\le0\) が切り取る多角形の上で \(f=(x-a)^2+\gamma(y-b)^2\) を最小にします。最適点 \(x_*\) ではいくつかの制約が効いていて等号で成り立ち、残りには余裕があります。

試す：中心 \((a,b)\) を多角形の外へドラッグし、最適点が辺や角で止まる様子を見てください。

カルーシュ・クーン・タッカー条件は、次の4つの性質をもつ乗数 \(\mu_i\) が存在することを述べます。停留性 \(-\nabla f(x_*)=\sum\mu_i\nabla g_i(x_*)\)、主実行可能性 \(g_i\le0\)、双対実行可能性 \(\mu_i\ge0\)、そして相補性 \(\mu_ig_i=0\) です。幾何的には、下り方向 \(-\nabla f\) は多角形の外、効いている壁の外向き法線が張る錐の中を向いていなければならず、そのためどの実行可能な動きも下りになりません。接していない壁の乗数は \(0\) で、壁が押し返すときだけ正になります。

中心 \((a,b)\) をドラッグしてください。多角形の内側では何も効いておらず、すべて \(\mu_i=0\) です。外側では、最適点は制約が1つ効いた辺に沿って滑るか、2つ効いた角にとどまります。\(f\) が凸で実行可能集合も凸な凸問題では KKT 条件は十分でもあるので、ただ1つの KKT 点が大域的な最小点です。凸性を壊すには鞍形 \(\gamma=-1\) を選んでください。すると KKT 条件を満たす点が複数現れ、それらは比べるべき候補にすぎなくなります。""",
 [('Stationarity','停留性',r"-\nabla f(x_*)=\sum_i\mu_i\nabla g_i(x_*)"),
  ('Primal feasibility','主実行可能性',r"g_i(x_*)\le0"),
  ('Dual feasibility','双対実行可能性',r"\mu_i\ge0"),
  ('Complementary slackness','相補性',r"\mu_i\,g_i(x_*)=0")],
 r"With the center at \((3,2)\) and \(\gamma=1\), the optimum is the corner \(x_*=(5/3,7/6)\) where \(x+2y\le4\) and \(2x+y\le4.5\) are both active. There \(-\nabla f=(8/3,5/3)=\tfrac29(1,2)+\tfrac{11}9(2,1)\), so \(\mu_3=2/9\) and \(\mu_4=11/9\), both positive, and \(f(x_*)=89/36\approx2.472\).",
 r"中心が \((3,2)\)、\(\gamma=1\) のとき、最適点は \(x+2y\le4\) と \(2x+y\le4.5\) がともに効く角 \(x_*=(5/3,7/6)\) です。そこで \(-\nabla f=(8/3,5/3)=\tfrac29(1,2)+\tfrac{11}9(2,1)\) なので、\(\mu_3=2/9\)、\(\mu_4=11/9\) でどちらも正、\(f(x_*)=89/36\approx2.472\) です。",
 r"The KKT conditions are necessary only under a constraint qualification, such as linearly independent active gradients; for linear constraints like these one always holds. Without convexity they are not sufficient.",
 r"KKT 条件が必要条件になるのは、効いている制約の勾配が1次独立であるといった制約想定が成り立つときだけです。ここのような線形の制約では常に成り立ちます。凸性がなければ十分条件ではありません。",
 'What does complementary slackness say about a constraint with slack?','余裕のある制約について、相補性は何を述べていますか？',
 r"Its multiplier is zero: \(\mu_ig_i=0\) with \(g_i<0\) forces \(\mu_i=0\), so a wall that is not touched exerts no force and has no shadow price.",r"その乗数は \(0\) です。\(g_i<0\) で \(\mu_ig_i=0\) なら \(\mu_i=0\) となり、触れていない壁は力を及ぼさず、影の価格もないからです。",
 [p('ax',r'Center \(a\)',r'中心 \(a\)',-0.75,3.35,0.05,3),p('ay',r'Center \(b\)',r'中心 \(b\)',-0.75,2.75,0.05,2),['shape','Shape of f','f の形',0,2,1,0,[[r'Round, \(\gamma=1\)',r'円形、\(\gamma=1\)'],[r'Stretched, \(\gamma=3\)',r'細長い、\(\gamma=3\)'],[r'Saddle, \(\gamma=-1\)',r'鞍形、\(\gamma=-1\)']]]])
lab(t,'opt-newton','5. Newton\u2019s method and quadratic convergence','5. ニュートン法と2次収束',
 r"""Newton's method replaces \(f\) near the current point \(x_k\) by its second-order Taylor model \(m(x_k+d)=f+\nabla f\cdot d+\tfrac12d^{\top}Hd\) and jumps to the model's minimum, the Newton step \(d=-H^{-1}\nabla f\). The 3D view shows the model as an orange paraboloid touching the graph at \(x_k\); its lowest point is where the next iterate lands.

Try: Step \(k\) through the iterates and compare the three methods.

The test function is \(f=e^{x+3y-0.1}+e^{x-3y-0.1}+e^{-x-0.1}\), a standard example from Boyd and Vandenberghe: convex, smooth and not quadratic, with minimum \(p^*=2\sqrt2e^{-0.1}\) at \((-\tfrac12\ln2,0)\). Because the model is exact to second order, the error after a step is quadratic in the error before it, \(\|x_{k+1}-x^*\|\le\tfrac{L}{2m}\|x_k-x^*\|^2\), where \(m\) bounds the curvature from below and \(L\) is the Lipschitz constant of the Hessian. Once the error is small, the number of correct digits doubles each step, which the log plot shows as a curve bending ever more steeply down. Gradient descent, by contrast, gains a fixed number of digits per step at best.

Far from the minimum the quadratic model can be a poor guide, so damped Newton backtracks along the Newton direction until \(f\) drops enough; on this function it always accepts the full step. Freezing the Hessian at the start saves work but loses the second-order fit, and the convergence falls back to linear. The Newton decrement \(\lambda^2=\nabla f^{\top}H^{-1}\nabla f\) measures progress: \(\lambda^2/2\) is the model's predicted drop and estimates \(f-p^*\).""",
 r"""ニュートン法は、現在の点 \(x_k\) の近くで \(f\) を2次のテイラーモデル \(m(x_k+d)=f+\nabla f\cdot d+\tfrac12d^{\top}Hd\) に置き換え、そのモデルの最小点、つまりニュートンステップ \(d=-H^{-1}\nabla f\) に跳びます。3D 図では、モデルは \(x_k\) でグラフに接する橙の放物面で、その最低点に次の反復点が着地します。

試す：反復 \(k\) を進めて、3つの方法を比べてください。

試験関数は Boyd と Vandenberghe の標準的な例 \(f=e^{x+3y-0.1}+e^{x-3y-0.1}+e^{-x-0.1}\) です。凸で滑らかですが2次関数ではなく、\((-\tfrac12\ln2,0)\) で最小値 \(p^*=2\sqrt2e^{-0.1}\) をとります。モデルは2次まで正確なので、1ステップ後の誤差は前の誤差の2乗で抑えられます：\(\|x_{k+1}-x^*\|\le\tfrac{L}{2m}\|x_k-x^*\|^2\)。ここで \(m\) は曲率の下界、\(L\) はヘッセ行列のリプシッツ定数です。誤差が小さくなると正しい桁数は毎回倍になり、対数グラフではどんどん急に下へ曲がる曲線として現れます。対照的に、勾配降下法は良くても1ステップあたり決まった桁数しか得られません。

最小点から遠いところでは2次モデルはあまり当てにならないので、減衰ニュートン法はニュートン方向に沿って \(f\) が十分下がるまで後退します。この関数では常に全ステップが受け入れられます。ヘッセ行列を始点で固定すると計算は減りますが、2次の当てはまりが失われ、収束は1次に戻ります。ニュートン減少量 \(\lambda^2=\nabla f^{\top}H^{-1}\nabla f\) が進み具合を測ります。\(\lambda^2/2\) はモデルが予測する減少量で、\(f-p^*\) の見積もりになります。""",
 [('Damped Newton step','減速ニュートンステップ',r"x_{k+1}=x_k-t_k\,H(x_k)^{-1}\nabla f(x_k)"),
  ('Quadratic convergence','2次収束',r"\|x_{k+1}-x^*\|\le\frac{L}{2m}\|x_k-x^*\|^2"),
  ('Newton decrement','ニュートン減少量',r"\lambda^2=\nabla f^{\top}H^{-1}\nabla f")],
 r"From \((-1.4,0.4)\), Newton's errors \(f-p^*\) are \(1.9\), \(0.11\), \(3.2\times10^{-3}\), \(2.7\times10^{-6}\) and \(1.9\times10^{-12}\): the exponent roughly doubles each step. Gradient descent with backtracking needs \(29\) steps to reach \(10^{-12}\), and Newton with the Hessian frozen at the start needs \(24\).",
 r"\((-1.4,0.4)\) から始めると、ニュートン法の誤差 \(f-p^*\) は \(1.9\)、\(0.11\)、\(3.2\times10^{-3}\)、\(2.7\times10^{-6}\)、\(1.9\times10^{-12}\) で、指数が毎回ほぼ倍になります。バックトラック付きの勾配降下法では \(10^{-12}\) に達するまで \(29\) ステップ、始点でヘッセ行列を固定したニュートン法では \(24\) ステップかかります。",
 r"Quadratic convergence is local. Each step costs a Hessian solve, which is expensive in high dimensions, and where the Hessian is not positive definite the pure Newton step can head uphill or toward a saddle.",
 r"2次収束は局所的な性質です。各ステップでヘッセ行列の連立方程式を解く必要があり、高次元では高くつきます。ヘッセ行列が正定値でないところでは、純粋なニュートンステップは上り坂や鞍点の方へ向かうことがあります。",
 'Why does the number of correct digits double?','正しい桁数が倍になるのはなぜですか？',
 r"The quadratic model is exact up to third-order terms, so the next error is about a constant times the square of the current one: an error of \(10^{-3}\) becomes about \(10^{-6}\).",r"2次モデルは3次の項を除いて正確なので、次の誤差はおよそ定数と今の誤差の2乗の積になるからです。\(10^{-3}\) の誤差はおよそ \(10^{-6}\) になります。",
 [['method','Method','方法',0,2,1,1,[['Gradient descent','勾配降下法'],['Newton','ニュートン法'],['Frozen Hessian','固定したヘッセ行列']]],p('step',r'Iterate \(k\) shown',r'表示する反復 \(k\)',0,8,1,0),p('sx',r'Start \(x_0\)',r'始点 \(x_0\)',-1.5,0.8,0.05,-1.4),p('sy',r'Start \(y_0\)',r'始点 \(y_0\)',-0.45,0.45,0.05,0.4)])
lab(t,'opt-momentum','6. Momentum: the heavy-ball method','6. 慣性：重い球の方法',
 r"""Gradient descent forgets everything but the current slope, so in a long narrow valley it keeps rebuilding its speed along the floor while bouncing between the walls. Polyak's heavy-ball method adds memory: \(x_{k+1}=x_k-\alpha\nabla f(x_k)+\beta(x_k-x_{k-1})\), the update of a ball rolling with friction, where \(\beta\) is the fraction of the last step kept as momentum.

Try: Raise the momentum \(\beta\) and watch the path change from creeping to overshooting and spiraling.

On the quadratic \(f=\tfrac12(x^2+\kappa y^2)\) each coordinate obeys a linear recurrence \(e_{k+1}=(1+\beta-\alpha\ell)e_k-\beta e_{k-1}\), with \(\ell=1\) or \(\kappa\), and its convergence rate is the larger root of \(r^2-(1+\beta-\alpha\ell)r+\beta=0\). Gradient descent at its best step \(\eta=2/(1+\kappa)\) has the rate \((\kappa-1)/(\kappa+1)\approx1-2/\kappa\). With \(\alpha=4/(1+\sqrt\kappa)^2\) and \(\beta^*=\big((\sqrt\kappa-1)/(\sqrt\kappa+1)\big)^2\), every root of both modes has modulus \(\sqrt{\beta^*}\), and the heavy ball converges at the rate \((\sqrt\kappa-1)/(\sqrt\kappa+1)\approx1-2/\sqrt\kappa\). The number of steps for a given accuracy therefore falls from order \(\kappa\) to order \(\sqrt\kappa\), a tenfold saving when \(\kappa=100\).

The paths show the price: the ball overshoots and spirals into the minimum instead of creeping. Too much momentum and the spiral stops shrinking. Nesterov's accelerated gradient achieves a speedup of the same order, \(\sqrt\kappa\), for every smooth strongly convex function, not just quadratics.""",
 r"""勾配降下法は今の傾き以外をすべて忘れるので、長く細い谷では壁の間を跳ね返りながら、谷底に沿った速さを毎回作り直すことになります。ポリャクの重い球の方法は記憶を加えます：\(x_{k+1}=x_k-\alpha\nabla f(x_k)+\beta(x_k-x_{k-1})\)。これは摩擦を受けて転がる球の更新式で、\(\beta\) は前のステップのうち慣性として残す割合です。

試す：慣性 \(\beta\) を大きくし、這うような経路が行き過ぎて渦を巻く経路に変わる様子を見てください。

2次関数 \(f=\tfrac12(x^2+\kappa y^2)\) では、各座標は \(\ell=1\) または \(\kappa\) について線形漸化式 \(e_{k+1}=(1+\beta-\alpha\ell)e_k-\beta e_{k-1}\) に従い、収束の速さは \(r^2-(1+\beta-\alpha\ell)r+\beta=0\) の大きい方の根で決まります。勾配降下法は最良の刻み幅 \(\eta=2/(1+\kappa)\) で速さ \((\kappa-1)/(\kappa+1)\approx1-2/\kappa\) です。\(\alpha=4/(1+\sqrt\kappa)^2\)、\(\beta^*=\big((\sqrt\kappa-1)/(\sqrt\kappa+1)\big)^2\) とすると、両方のモードの根の絶対値がすべて \(\sqrt{\beta^*}\) になり、重い球は速さ \((\sqrt\kappa-1)/(\sqrt\kappa+1)\approx1-2/\sqrt\kappa\) で収束します。したがって所定の精度に必要なステップ数は \(\kappa\) の程度から \(\sqrt\kappa\) の程度に減り、\(\kappa=100\) では10分の1になります。

経路にはその代償が見えます。球は行き過ぎ、這うのではなく渦を巻いて最小点に入ります。慣性が大きすぎると渦は縮まなくなります。ネステロフの加速勾配法は、2次関数に限らず、滑らかで強凸なすべての関数で同じ程度、\(\sqrt\kappa\) 倍の加速を実現します。""",
 [('Heavy-ball step','重い球の更新',r"\begin{aligned}x_{k+1}={}&x_k-\alpha\nabla f(x_k)\\&{}+\beta(x_k-x_{k-1})\end{aligned}"),
  ('Best parameters','最良のパラメータ',r"\begin{aligned}\alpha&=\frac{4}{(1+\sqrt\kappa)^2}\\\beta^*&=\Big(\frac{\sqrt\kappa-1}{\sqrt\kappa+1}\Big)^2\end{aligned}"),
  ('Convergence rate','収束率',r"\rho=\frac{\sqrt\kappa-1}{\sqrt\kappa+1}")],
 r"For \(\kappa=100\), gradient descent has \(\rho=99/101\approx0.980\) and the heavy ball \(\rho=9/11\approx0.818\). Since \(f\) shrinks like \(\rho^{2k}\), lowering it by a factor \(10^6\) takes about \(345\) gradient steps but only about \(35\) heavy-ball steps.",
 r"\(\kappa=100\) では、勾配降下法の速さは \(\rho=99/101\approx0.980\)、重い球は \(\rho=9/11\approx0.818\) です。\(f\) は \(\rho^{2k}\) のように縮むので、\(10^6\) 分の1に下げるには勾配降下法で約 \(345\) ステップ、重い球ではわずか約 \(35\) ステップです。",
 r"The heavy ball's tuned rate is proved for quadratics; on general convex functions it can fail to converge. The \(y\) axis of the path plot is stretched for visibility, so the contours are narrower than drawn.",
 r"重い球の調整された速さが証明されているのは2次関数の場合です。一般の凸関数では収束しないこともあります。経路の図の \(y\) 軸は見やすさのため引き伸ばしているので、等高線は描かれているより細長くなります。",
 'Why does momentum help most when the condition number is large?','条件数が大きいときに慣性が最も役立つのはなぜですか？',
 r"The rate improves from about \(1-2/\kappa\) to about \(1-2/\sqrt\kappa\), so the number of steps drops by a factor of about \(\sqrt\kappa\), which is largest for ill-conditioned problems.",r"速さが約 \(1-2/\kappa\) から約 \(1-2/\sqrt\kappa\) に改善するので、ステップ数は約 \(\sqrt\kappa\) 分の1になり、悪条件の問題ほどその効果が大きくなるからです。",
 [p('kappa',r'Condition number \(\kappa\)',r'条件数 \(\kappa\)',4,100,1,30),p('beta',r'Momentum \(\beta\)',r'慣性 \(\beta\)',0,0.95,0.01,0.48)])
t=topic('probability-inference','Probability: learning from uncertainty','確率：不確実性から学ぶ',r"""Probability is the mathematics of uncertainty, and inference is the use of probability to learn from data. Kolmogorov's axioms give the foundation: a sample space \(\Omega\), a family of events, and a measure \(P\) with \(P(\Omega)=1\) that adds over disjoint events. Everything else is built on that.

Conditional probability \(P(A\mid B)=P(A\cap B)/P(B)\) restricts the space to what is known; independence is the case where knowing \(B\) changes nothing; Bayes' theorem reverses a conditional probability, and applied to an unknown parameter it becomes a rule for updating belief: the posterior is proportional to the prior times the likelihood.

Random variables carry expectations and variances. Expectation is linear without conditions, while variances add only when the covariances vanish, and that difference is why averaging independent measurements works. Generating functions turn sums of independent variables into products and are the natural tool for branching populations, where the chance that a family line dies out is the smallest fixed point of one function.

Limit theorems explain why a few distributions appear everywhere: sums of many small independent effects become normal, rare events become Poisson, and waiting times become geometric or exponential.

The experiments update a beta prior flip by flip, watch standardized binomial sums approach the normal curve, condition on an event in the unit square, add two dependent dice, iterate a generating function to the extinction probability of a branching process, and drop balls through a Galton board to see the binomial, Poisson and normal laws emerge.""",r"""確率は不確実性の数学であり、推測とはデータから学ぶために確率を使うことです。土台はコルモゴロフの公理で、標本空間 \(\Omega\)、事象の族、そして互いに素な事象について加法的で \(P(\Omega)=1\) を満たす測度 \(P\) からなります。他のすべてはその上に築かれます。

条件付き確率 \(P(A\mid B)=P(A\cap B)/P(B)\) は空間をわかっている部分に制限し、独立性は \(B\) を知っても何も変わらない場合です。ベイズの定理は条件付き確率の向きを逆にし、未知のパラメータに適用すると信念を更新する規則、つまり事後分布は事前分布と尤度の積に比例するという規則になります。

確率変数には期待値と分散があります。期待値は条件なしに線形ですが、分散が足し算になるのは共分散が消えるときだけで、この違いが独立な測定の平均がうまくいく理由です。母関数は独立な変数の和を積に変え、分岐する集団を調べる自然な道具です。そこでは家系が途絶える確率が1つの関数の最小の不動点になります。

極限定理は、いくつかの分布がいたるところに現れる理由を説明します。多くの小さな独立な効果の和は正規分布に、まれな事象はポアソン分布に、待ち時間は幾何分布や指数分布になります。

ここでの実験では、ベータ事前分布をコインを投げるたびに更新し、標準化した二項分布の和が正規曲線に近づく様子を見て、単位正方形の中で事象に条件を付け、従属する2つのサイコロを足し、母関数を反復して分岐過程の絶滅確率を求め、ゴルトンボードに玉を落として二項分布・ポアソン分布・正規分布が現れる様子を見ます。""",'applications','Fractions, counting, and basic probability','分数・場合の数・初歩的な確率','Brown University · Seeing Theory','https://seeing-theory.brown.edu/bayesian-inference/index.html')
lab(t,'bayes','1. Update a belief','1. 信念を更新する',
 r"""Bayes' theorem turns a model of the data into a statement about the unknown. Here the unknown is the probability \(p\) that a coin lands heads, and belief about it is a density on \([0,1]\). Start from a beta prior \(\operatorname{Beta}(\alpha,\beta)\), whose density is proportional to \(p^{\alpha-1}(1-p)^{\beta-1}\).

Try: Play the flips to add the observations one at a time: the order changes the path but not the destination, and the band narrows roughly like \(1/\sqrt{h+t}\).

Seeing \(h\) heads and \(t\) tails in independent flips has likelihood \(p^h(1-p)^t\), and Bayes' theorem says the posterior is proportional to prior times likelihood, \(p^{\alpha+h-1}(1-p)^{\beta+t-1}\), which is again a beta density. That closure is called conjugacy, and it turns the update into bookkeeping: heads add to \(\alpha\), tails add to \(\beta\), and the prior acts like \(\alpha-1\) heads and \(\beta-1\) tails seen in advance.

The solid curve is the posterior, the dashed curve the prior and the dotted curve the likelihood rescaled to area \(1\). The shaded band is the central 95% credible interval, which holds \(p\) with posterior probability \(0.95\), and the gold line marks the posterior mean \((\alpha+h)/(\alpha+\beta+h+t)\), which is also the probability that the next flip lands heads.""",
 r"""ベイズの定理は、データのモデルを未知量についての主張に変えます。ここでの未知量はコインの表が出る確率 \(p\) で、それについての信念は \([0,1]\) 上の密度です。ベータ事前分布 \(\operatorname{Beta}(\alpha,\beta)\) から始めます。その密度は \(p^{\alpha-1}(1-p)^{\beta-1}\) に比例します。

試す：再生すると観測を1回ずつ加えます。順番は途中の経過を変えますが行き着く先は変えず、帯はおよそ \(1/\sqrt{h+t}\) のように狭くなります。

独立な試行で表 \(h\) 回、裏 \(t\) 回を見る尤度は \(p^h(1-p)^t\) で、ベイズの定理によれば事後分布は事前分布と尤度の積 \(p^{\alpha+h-1}(1-p)^{\beta+t-1}\) に比例し、これは再びベータ密度です。この閉じた性質を共役性と呼び、更新は帳簿づけになります。表は \(\alpha\) に、裏は \(\beta\) に加わり、事前分布は前もって見た表 \(\alpha-1\) 回と裏 \(\beta-1\) 回のように働きます。

実線は事後分布、破線は事前分布、点線は面積 \(1\) に規格化した尤度です。塗った帯は中央95%信用区間で、事後確率 \(0.95\) で \(p\) を含みます。金色の線は事後平均 \((\alpha+h)/(\alpha+\beta+h+t)\) を示し、これは次の1回が表になる確率でもあります。""",
 [('Posterior density','事後密度',r"\pi(p\mid h,t)=\frac{p^{h}(1-p)^{t}\,\pi(p)}{\int_0^1q^{h}(1-q)^{t}\,\pi(q)\,dq}"),
  ('Update of a beta prior','ベータ事前分布の更新',r"\operatorname{Beta}(\alpha,\beta)\ \to\ \operatorname{Beta}(\alpha+h,\beta+t)")],
 r"With the flat prior \(\operatorname{Beta}(1,1)\) and \(3\) heads and \(1\) tail, the posterior is \(\operatorname{Beta}(4,2)\), with mean \(\tfrac46=\tfrac23\) and mode \(\tfrac34\). Its variance is \(\frac{4\cdot2}{6^2\cdot7}=\frac2{63}\), a standard deviation of about \(0.18\), so four flips still leave \(p\) very uncertain.",
 r"一様な事前分布 \(\operatorname{Beta}(1,1)\) で表 \(3\) 回、裏 \(1\) 回なら、事後分布は \(\operatorname{Beta}(4,2)\) で、平均は \(\tfrac46=\tfrac23\)、最頻値は \(\tfrac34\) です。分散は \(\frac{4\cdot2}{6^2\cdot7}=\frac2{63}\)、標準偏差は約 \(0.18\) なので、4回の試行では \(p\) はまだ大きく不確かです。",
 r"The flips are assumed independent with one fixed unknown \(p\), and the posterior is conditional on that model. A credible interval is a probability statement about \(p\) given the data, which is not what a frequentist confidence interval says.",
 r"各試行は独立で、未知の \(p\) は一定と仮定しており、事後分布はこのモデルに依存します。信用区間はデータが与えられたときの \(p\) についての確率の主張で、頻度論の信頼区間が述べることとは異なります。",
 'Why does the order of the flips not matter?','試行の順番が関係ないのはなぜですか？',
 r"The likelihood \(p^h(1-p)^t\) depends only on the counts, so updating one flip at a time multiplies the same factors in a different order.",r"尤度 \(p^h(1-p)^t\) は回数だけに依存するので、1回ずつ更新しても同じ因子を違う順番で掛けるだけだからです。",
 [p('alpha',r'Prior \(\alpha\)',r'事前 \(\alpha\)',1,8,1,1),p('beta',r'Prior \(\beta\)',r'事前 \(\beta\)',1,8,1,1),p('h','Heads','表',0,30,1,3),p('t','Tails','裏',0,30,1,1)])
lab(t,'clt','2. Standardized sums','2. 標準化した和',
 r"""Add \(n\) independent Bernoulli trials, each equal to \(1\) with probability \(p\): the sum \(S_n\) is binomial with mean \(np\) and variance \(npq\), where \(q=1-p\). Standardize it, \(Z_n=(S_n-np)/\sqrt{npq}\), so that every \(n\) gives mean \(0\) and variance \(1\). The central limit theorem says that the distribution of \(Z_n\) approaches the standard normal: \(P(Z_n\le z)\to\Phi(z)\) for every \(z\).

Try: Hover over a bar to read its probability.

On the left the bars are the exact binomial probabilities placed at the standardized values. Each bar has width \(1/\sqrt{npq}\) and height \(\sqrt{npq}\,P(S_n=k)\), so bar areas are probabilities and the bars can be compared with the density \(\varphi(z)=e^{-z^2/2}/\sqrt{2\pi}\).

On the right the largest vertical gap between the two distribution functions, the Kolmogorov distance \(\sup_z|F_n(z)-\Phi(z)|\), is computed exactly for every \(n\) up to \(60\) and drawn on a log scale. It falls like \(1/\sqrt n\), as the Berry–Esseen theorem guarantees, and the dashed line is that theorem's bound. A lopsided coin converges slowly: its sum is skewed, with skewness \((q-p)/\sqrt{npq}\), and the bound grows with \(p^2+q^2\) for the same reason.""",
 r"""成功確率 \(p\) で \(1\) になる独立なベルヌーイ試行を \(n\) 回足すと、和 \(S_n\) は平均 \(np\)、分散 \(npq\) の二項分布に従います。ここで \(q=1-p\) です。これを \(Z_n=(S_n-np)/\sqrt{npq}\) と標準化すると、どの \(n\) でも平均 \(0\)、分散 \(1\) になります。中心極限定理によれば、\(Z_n\) の分布は標準正規分布に近づきます。つまりすべての \(z\) で \(P(Z_n\le z)\to\Phi(z)\) です。

試す：棒の上にカーソルを置くと、その確率が読めます。

左の棒は、厳密な二項確率を標準化した値の位置に置いたものです。各棒の幅は \(1/\sqrt{npq}\)、高さは \(\sqrt{npq}\,P(S_n=k)\) なので、棒の面積が確率になり、密度 \(\varphi(z)=e^{-z^2/2}/\sqrt{2\pi}\) と比べられます。

右では、2つの分布関数の縦方向の最大のずれ、つまりコルモゴロフ距離 \(\sup_z|F_n(z)-\Phi(z)|\) を \(60\) までのすべての \(n\) について厳密に計算し、対数目盛で描いています。ずれはベリー・エッセンの定理が保証するとおり \(1/\sqrt n\) のように減り、破線はこの定理の上界です。偏ったコインは収束が遅くなります。和が歪度 \((q-p)/\sqrt{npq}\) で歪むからで、上界が \(p^2+q^2\) とともに大きくなるのも同じ理由です。""",
 [('Central limit theorem','中心極限定理',r"Z_n=\frac{S_n-np}{\sqrt{npq}}\ \xrightarrow{d}\ N(0,1)"),
  ('Berry–Esseen bound','ベリー・エッセンの評価',r"\sup_z|F_n(z)-\Phi(z)|\le\frac{0.4748\,(p^2+q^2)}{\sqrt{npq}}")],
 r"For \(n=20\) and \(p=0.5\), the sum has mean \(10\) and variance \(5\). The exact value \(P(S_{20}\le12)=0.8684\) is matched by the normal approximation with the continuity correction, \(\Phi(2.5/\sqrt5)=\Phi(1.118)\approx0.8682\).",
 r"\(n=20\)、\(p=0.5\) では、和の平均は \(10\)、分散は \(5\) です。厳密な値 \(P(S_{20}\le12)=0.8684\) は、連続性補正をした正規近似 \(\Phi(2.5/\sqrt5)=\Phi(1.118)\approx0.8682\) とよく一致します。",
 r"Convergence in distribution says nothing about single outcomes, and \(S_n\) stays an integer however large \(n\) is: each single value has probability of order \(1/\sqrt n\), and a density appears only after rescaling.",
 r"分布収束は個々の結果については何も述べません。\(n\) がどれほど大きくても \(S_n\) は整数のままで、1つの値の確率は \(1/\sqrt n\) 程度です。密度が現れるのは尺度を変えた後だけです。",
 r'Why does a coin with \(p=0.1\) need more trials than a fair coin?',r'\(p=0.1\) のコインが公平なコインより多くの試行を必要とするのはなぜですか？',
 r"Its sum is skewed, with skewness \((q-p)/\sqrt{npq}\), and the normal curve is symmetric; the skewness fades only like \(1/\sqrt n\).",r"和が歪度 \((q-p)/\sqrt{npq}\) で歪んでいて、正規曲線は対称だからです。歪度は \(1/\sqrt n\) のようにしか消えません。",
 [p('n',r'Trials \(n\)',r'試行回数 \(n\)',2,60,1,20),p('p',r'Success probability \(p\)',r'成功確率 \(p\)',.1,.9,.05,.5)])
lab(t,'conditional','3. Conditional probability','3. 条件付き確率',
 r"""A probability space has three parts: a sample space \(\Omega\), a family of events, and a probability \(P\) with \(P(\Omega)=1\), \(P(A)\ge0\), and additivity over disjoint events. Here \(\Omega\) is the unit square and probability is area. Event \(B\) is a vertical strip of width \(P(B)\), and event \(A\) is the shaded region whose height is \(P(A\mid B)\) inside the strip and \(P(A\mid B^c)\) outside it.

Try: Drag the edge of the strip and the two heights.

Conditioning on \(B\) means restricting attention to the strip and rescaling it to total probability \(1\), so \(P(A\mid B)=P(A\cap B)/P(B)\). The law of total probability adds the two pieces of \(A\), and Bayes' theorem divides the same intersection by \(P(A)\) instead, to get \(P(B\mid A)\). The right panel shows the one numerator \(P(A\cap B)\) over three different denominators.

The two conditional probabilities differ unless \(P(A)=P(B)\), and mixing them up, the prosecutor's fallacy, is a classic error: a test that is positive in 99% of people with a disease can still leave the probability of disease given a positive test small, if the disease is rare. When the heights match, \(A\) and \(B\) are independent, \(P(A\cap B)=P(A)P(B)\), and conditioning on \(B\) changes nothing.""",
 r"""確率空間は3つの部分からなります。標本空間 \(\Omega\)、事象の族、そして \(P(\Omega)=1\)、\(P(A)\ge0\)、互いに素な事象についての加法性を満たす確率 \(P\) です。ここでは \(\Omega\) は単位正方形で、確率は面積です。事象 \(B\) は幅 \(P(B)\) の縦の帯で、事象 \(A\) は塗った領域です。その高さは帯の内側で \(P(A\mid B)\)、外側で \(P(A\mid B^c)\) です。

試す：帯の端と2つの高さをドラッグしてください。

\(B\) で条件付けるとは、帯の中だけに注目し、全確率が \(1\) になるように尺度を変えることで、\(P(A\mid B)=P(A\cap B)/P(B)\) となります。全確率の法則は \(A\) の2つの部分を足し、ベイズの定理は同じ共通部分を代わりに \(P(A)\) で割って \(P(B\mid A)\) を求めます。右の図は、1つの分子 \(P(A\cap B)\) を3つの異なる分母の上に示しています。

2つの条件付き確率は \(P(A)=P(B)\) でない限り異なり、両者の混同は検察官の誤謬と呼ばれる典型的な誤りです。病気の人の99%で陽性になる検査でも、病気がまれなら、陽性のときに病気である確率は小さいままでありえます。高さがそろうと \(A\) と \(B\) は独立になり、\(P(A\cap B)=P(A)P(B)\) で、\(B\) で条件付けても何も変わりません。""",
 [('Conditional probabilities','条件付き確率',r"\begin{aligned}P(A\mid B)&=\frac{P(A\cap B)}{P(B)}\\P(B\mid A)&=\frac{P(A\cap B)}{P(A)}\end{aligned}"),
  ('Total probability','全確率の法則',r"\begin{aligned}P(A)={}&P(A\mid B)P(B)\\&{}+P(A\mid B^c)P(B^c)\end{aligned}")],
 r"If \(P(B)=0.4\), \(P(A\mid B)=0.75\) and \(P(A\mid B^c)=0.25\), then \(P(A\cap B)=0.3\) and \(P(A)=0.3+0.6\cdot0.25=0.45\). So \(P(B\mid A)=0.3/0.45=\tfrac23\), not \(0.75\).",
 r"\(P(B)=0.4\)、\(P(A\mid B)=0.75\)、\(P(A\mid B^c)=0.25\) なら、\(P(A\cap B)=0.3\)、\(P(A)=0.3+0.6\cdot0.25=0.45\) です。したがって \(P(B\mid A)=0.3/0.45=\tfrac23\) で、\(0.75\) ではありません。",
 r"The formula needs \(P(B)>0\). Conditioning on an event of probability \(0\), such as an exact value of a continuous variable, needs densities or the general theory of conditional expectation.",
 r"この式には \(P(B)>0\) が必要です。連続変数がちょうどある値をとるといった確率 \(0\) の事象で条件付けるには、密度か、条件付き期待値の一般論が必要です。",
 r'When is \(P(A\mid B)=P(B\mid A)\)?',r'\(P(A\mid B)=P(B\mid A)\) となるのはいつですか？',
 r"When \(P(A)=P(B)\), or when \(P(A\cap B)=0\): both share the numerator \(P(A\cap B)\) and differ only in the denominator.",r"\(P(A)=P(B)\) のとき、または \(P(A\cap B)=0\) のときです。どちらも分子 \(P(A\cap B)\) は共通で、分母だけが異なるからです。",
 [p('b',r'Probability of \(B\)',r'\(B\) の確率',.1,.9,.05,.4),p('inside',r'\(P(A\mid B)\)',r'\(P(A\mid B)\)',0,1,.05,.75),p('outside',r'\(P(A\mid B^c)\)',r'\(P(A\mid B^c)\)',0,1,.05,.25)])
lab(t,'pi-moments','4. Expectation and variance of a sum','4. 和の期待値と分散',
 r"""Two dice \(X\) and \(Y\) are each fair, so \(E[X]=E[Y]=\tfrac72\) and \(\operatorname{Var}X=\operatorname{Var}Y=\tfrac{35}{12}\), but they need not be independent. The dependence \(w\) mixes the independent joint law with a perfectly coupled one: for \(w>0\) the second die copies the first with probability \(w\), and for \(w<0\) it shows the opposite face \(7-X\) with probability \(|w|\). Either way both marginals stay uniform, as the row and column sums of the grid confirm.

Try: Move \(w\) from \(-1\) to \(1\) and watch the mean stay put while the spread of the sum changes.

Expectation is linear whatever the dependence, \(E[X+bY]=E[X]+b\,E[Y]\), because an expectation is a sum over the joint law and sums split. Variance is not linear. Expanding the square gives \(\operatorname{Var}(X+bY)=\operatorname{Var}X+b^2\operatorname{Var}Y+2b\operatorname{Cov}(X,Y)\), and here \(\operatorname{Cov}(X,Y)=\tfrac{35}{12}w\), so the correlation is exactly \(w\).

The right panel is the distribution of \(Z=X+bY\), found by adding the joint probabilities of all cells with \(x+by=z\), with its mean and one standard deviation either side. Independence means \(P(X=x,Y=y)=P(X=x)P(Y=y)\) for every cell, which in this family happens only at \(w=0\); drag the gold marker to compare the two sides of that equation in any cell. At \(w=-1\) and \(b=1\) the sum is always \(7\): all the variance cancels.""",
 r"""2つのサイコロ \(X\)、\(Y\) はどちらも公平なので \(E[X]=E[Y]=\tfrac72\)、\(\operatorname{Var}X=\operatorname{Var}Y=\tfrac{35}{12}\) ですが、独立とは限りません。依存の強さ \(w\) は、独立な同時分布と完全に結びついた同時分布を混ぜます。\(w>0\) では2つ目のサイコロが確率 \(w\) で1つ目と同じ目を写し、\(w<0\) では確率 \(|w|\) で反対の面 \(7-X\) を出します。どちらの場合も周辺分布は一様のままで、格子の行和と列和がそれを確かめます。

試す：\(w\) を \(-1\) から \(1\) まで動かし、平均は変わらず和の散らばりだけが変わることを確かめてください。

期待値は依存の仕方によらず線形で、\(E[X+bY]=E[X]+b\,E[Y]\) です。期待値は同時分布についての和であり、和は分けられるからです。分散は線形ではありません。2乗を展開すると \(\operatorname{Var}(X+bY)=\operatorname{Var}X+b^2\operatorname{Var}Y+2b\operatorname{Cov}(X,Y)\) で、ここでは \(\operatorname{Cov}(X,Y)=\tfrac{35}{12}w\) なので、相関係数はちょうど \(w\) です。

右の図は \(Z=X+bY\) の分布で、\(x+by=z\) となるすべてのマスの同時確率を足して求め、平均と両側に標準偏差1つ分を示しています。独立とはすべてのマスで \(P(X=x,Y=y)=P(X=x)P(Y=y)\) となることで、この族では \(w=0\) のときだけ成り立ちます。金色の印をドラッグすると、どのマスでもこの等式の両辺を比べられます。\(w=-1\)、\(b=1\) では和はいつも \(7\) で、分散はすべて打ち消し合います。""",
 [('Expectation','期待値',r"E[X+bY]=E[X]+b\,E[Y]"),
  ('Variance','分散',r"\begin{aligned}&\operatorname{Var}(X+bY)\\&\quad{}=\operatorname{Var}X+b^2\operatorname{Var}Y\\&\qquad{}+2b\operatorname{Cov}(X,Y)\end{aligned}")],
 r"With \(w=0.5\) and \(b=1\), \(\operatorname{Cov}(X,Y)=\tfrac{35}{24}\), so \(\operatorname{Var}(X+Y)=\tfrac{35}{12}+\tfrac{35}{12}+\tfrac{35}{12}=\tfrac{35}4=8.75\), against \(\tfrac{35}6\approx5.83\) for independent dice. The mean is \(7\) in both cases, and \(P(X=Y)=\tfrac{1-w}6+w=\tfrac7{12}\).",
 r"\(w=0.5\)、\(b=1\) では \(\operatorname{Cov}(X,Y)=\tfrac{35}{24}\) なので、\(\operatorname{Var}(X+Y)=\tfrac{35}{12}+\tfrac{35}{12}+\tfrac{35}{12}=\tfrac{35}4=8.75\) で、独立なサイコロの \(\tfrac{35}6\approx5.83\) より大きくなります。平均はどちらも \(7\) で、\(P(X=Y)=\tfrac{1-w}6+w=\tfrac7{12}\) です。",
 r"Uncorrelated does not imply independent in general: take \(X\) uniform on \(\{-1,0,1\}\) and \(Y=X^2\). In this one-parameter family the two notions happen to coincide at \(w=0\). The variance formula needs finite second moments.",
 r"一般には無相関でも独立とは限りません。\(X\) を \(\{-1,0,1\}\) 上の一様分布、\(Y=X^2\) とすると無相関ですが独立ではありません。この1パラメータの族では、たまたま \(w=0\) で2つの概念が一致します。分散の公式には有限な2次モーメントが必要です。",
 r'Why is \(E[X+Y]=7\) for every \(w\)?',r'どの \(w\) でも \(E[X+Y]=7\) となるのはなぜですか？',
 r"Linearity of expectation needs no independence, and each die stays fair for every \(w\), so \(E[X+Y]=\tfrac72+\tfrac72\).",r"期待値の線形性に独立性は不要で、どの \(w\) でも各サイコロは公平なままなので \(E[X+Y]=\tfrac72+\tfrac72\) だからです。",
 [p('w',r'Dependence \(w\)',r'依存の強さ \(w\)',-1,1,.05,0),p('b',r'Coefficient \(b\) in \(Z=X+bY\)',r'\(Z=X+bY\) の係数 \(b\)',-2,2,.5,1)])
lab(t,'pi-branching','5. Generating functions and extinction','5. 母関数と絶滅',
 r"""A branching process starts with one individual. Each individual independently has a random number of children with the same offspring law, and \(Z_n\) counts generation \(n\). The probability generating function \(G(s)=E[s^X]=\sum_kp_ks^k\) packs the whole offspring law into one function on \([0,1]\), with \(G(0)=p_0\), \(G(1)=1\) and \(G'(1)=m\), the mean number of children.

Try: Choose the offspring law and its mean, and move the number of generations to advance the cobweb and the tree together.

Generating functions turn sums of independent counts into products of their PGFs, and that makes the generation sizes easy: \(E[s^{Z_n}]=G_n(s)\), the \(n\)-fold composition \(G(G(\cdots G(s)))\). In particular \(P(Z_n=0)=G_n(0)\), which the cobweb on the left computes: start at \(0\), go up to the curve, across to the diagonal, and repeat. Because \(G\) is increasing and convex, the iterates climb to the smallest fixed point \(q=G(q)\) in \([0,1]\), and \(q\) is the probability that the family line ever dies out.

If \(m\le1\) the curve stays above the diagonal until \(s=1\) and extinction is certain, unless every individual has exactly one child. If \(m>1\) the curve crosses the diagonal at some \(q<1\), and with probability \(1-q\) the family survives forever and grows like \(m^n\). On the right is one family tree from the same law, drawn generation by generation.""",
 r"""分岐過程は1個体から始まります。各個体は互いに独立に、同じ子の数の分布に従ってランダムな数の子を残し、\(Z_n\) は第 \(n\) 世代の個体数です。確率母関数 \(G(s)=E[s^X]=\sum_kp_ks^k\) は子の数の分布全体を \([0,1]\) 上の1つの関数に詰め込み、\(G(0)=p_0\)、\(G(1)=1\)、\(G'(1)=m\)（子の数の平均）を満たします。

試す：子の数の分布とその平均を選び、世代数を動かすと、くもの巣図と家系図が一緒に進みます。

母関数は独立な個数の和をそれぞれの母関数の積に変えるので、世代の大きさが簡単に扱えます。\(E[s^{Z_n}]=G_n(s)\) で、これは \(n\) 回の合成 \(G(G(\cdots G(s)))\) です。特に \(P(Z_n=0)=G_n(0)\) で、左のくもの巣図がこれを計算します。\(0\) から始めて曲線まで上がり、対角線まで横に進み、これを繰り返します。\(G\) は増加で下に凸なので、反復は \([0,1]\) の中の最小の不動点 \(q=G(q)\) まで上っていき、\(q\) が家系がいつか途絶える確率です。

\(m\le1\) なら、すべての個体がちょうど1個体の子を残す場合を除いて、曲線は \(s=1\) まで対角線より上にあり、絶滅は確実です。\(m>1\) なら曲線はある \(q<1\) で対角線と交わり、確率 \(1-q\) で家系は永遠に続き、\(m^n\) のように増えます。右は同じ分布から得た家系図の一例で、世代ごとに描いています。""",
 [('Generating function','母関数',r"G(s)=\sum_{k\ge0}p_ks^k"),
  ('Extinction probability','絶滅確率',r"\begin{aligned}P(Z_n=0)&=G_n(0)\\&\nearrow\ q=\min\{s\in[0,1]:G(s)=s\}\end{aligned}"),
  ('Mean size','平均の大きさ',r"E[Z_n]=m^n")],
 r"In the binary split each individual has two potential children, each born with probability \(p\) independently, so \(G(s)=(1-p+ps)^2\) and \(m=2p\). With \(p=0.75\) the equation \(G(s)=s\) has the roots \(1\) and \(\big(\tfrac{1-p}p\big)^2=\tfrac19\), so the line dies out with probability \(q=\tfrac19\) and survives with probability \(\tfrac89\). For geometric offspring with mean \(m>1\), \(q=1/m\).",
 r"2分岐では各個体が2個体の子をもつ可能性があり、それぞれ独立に確率 \(p\) で生まれるので、\(G(s)=(1-p+ps)^2\)、\(m=2p\) です。\(p=0.75\) では方程式 \(G(s)=s\) の根は \(1\) と \(\big(\tfrac{1-p}p\big)^2=\tfrac19\) なので、家系は確率 \(q=\tfrac19\) で途絶え、確率 \(\tfrac89\) で続きます。平均 \(m>1\) の幾何分布の子の数では \(q=1/m\) です。",
 r"Individuals are assumed to reproduce independently with the same law in every generation, without limits on resources. The tree is drawn in full up to 120 individuals in a generation and summarized beyond that.",
 r"各個体は互いに独立に、どの世代でも同じ分布で子を残し、資源の制限はないと仮定しています。家系図は1世代120個体までは全体を描き、それを超えると要約して示します。",
 r'Why is extinction certain when \(m=1\)?',r'\(m=1\) のとき絶滅が確実なのはなぜですか？',
 r"Unless every individual has exactly one child, \(G\) is strictly convex with \(G(1)=1\) and \(G'(1)=1\), so it lies strictly above the diagonal on \([0,1)\) and its only fixed point is \(1\).",r"すべての個体がちょうど1個体の子をもつ場合を除けば、\(G\) は狭義に下に凸で \(G(1)=1\)、\(G'(1)=1\) なので、\([0,1)\) で対角線より真に上にあり、不動点は \(1\) だけだからです。",
 [['law','Offspring law','子の数の分布',0,2,1,0,[['Poisson','ポアソン'],['Binary split','2分岐'],['Geometric','幾何']]],p('m',r'Mean offspring \(m\)',r'子の数の平均 \(m\)',.2,2,.05,1.5),p('gen',r'Generations \(n\)',r'世代数 \(n\)',1,10,1,6),p('seed','Sample tree','家系図の例',1,12,1,5)])
lab(t,'pi-galton','6. A Galton board and the family of distributions','6. ゴルトンボードと分布の家族',
 r"""A Galton board turns coin flips into a distribution you can see. Each ball meets one peg in every row and falls to the right with probability \(p\), independently, so after \(n\) rows its bin is a sum of \(n\) Bernoulli trials: \(K\sim\operatorname{Bin}(n,p)\), with \(P(K=k)=\binom nkp^k(1-p)^{n-k}\) and mean \(np\). The board drops a few hundred balls along their simulated paths, and the panel beside it compares the bin frequencies with the exact binomial probabilities.

Try: Choose the limit to compare with, then play the gold ball down its path.

Many common distributions are limits or relatives of this one. With many rows and a fixed \(p\), the standardized count becomes normal, the central limit theorem of experiment 2. With rare deflections, \(p=\lambda/n\), the count becomes Poisson, \(\binom nk(\lambda/n)^k(1-\lambda/n)^{n-k}\to e^{-\lambda}\lambda^k/k!\): the law of rare events. The panel shows the total variation distance to the chosen approximation, and Le Cam's inequality bounds it by \(np^2\) in the Poisson case.

The number of failures before the first success is geometric, \(P(T=k)=(1-p)^kp\), and with time rescaled its limit is the exponential distribution; the wait for the \(r\)th success is negative binomial, with the gamma distribution as its limit. And when \(p\) itself is uncertain, the beta distribution of experiment 1 is the conjugate prior.""",
 r"""ゴルトンボードはコイン投げを目に見える分布に変えます。各玉はどの段でも1本のくぎに当たり、独立に確率 \(p\) で右へ落ちるので、\(n\) 段の後に入る箱は \(n\) 回のベルヌーイ試行の和です。つまり \(K\sim\operatorname{Bin}(n,p)\) で、\(P(K=k)=\binom nkp^k(1-p)^{n-k}\)、平均は \(np\) です。ボードは数百個の玉をシミュレーションした経路に沿って落とし、隣の図は箱の度数を厳密な二項確率と比べます。

試す：比べる極限を選び、金色の玉を経路に沿って落としてください。

よく使われる多くの分布は、この分布の極限か近い親戚です。段数が多く \(p\) が一定なら、標準化した個数は正規分布になります。実験2の中心極限定理です。右へ落ちるのがまれで \(p=\lambda/n\) なら、個数はポアソン分布 \(\binom nk(\lambda/n)^k(1-\lambda/n)^{n-k}\to e^{-\lambda}\lambda^k/k!\) になります。少数の法則です。図には選んだ近似との全変動距離を示し、ポアソンの場合はル・カムの不等式によりそれは \(np^2\) 以下です。

最初の成功までの失敗の回数は幾何分布 \(P(T=k)=(1-p)^kp\) に従い、時間の尺度を変えた極限は指数分布です。\(r\) 回目の成功までの待ち時間は負の二項分布で、その極限はガンマ分布です。そして \(p\) 自体が不確かなときは、実験1のベータ分布が共役事前分布になります。""",
 [('Poisson limit','ポアソン極限',r"\binom nkp^k(1-p)^{n-k}\ \xrightarrow{\,np=\lambda\,}\ e^{-\lambda}\frac{\lambda^k}{k!}"),
  ('Normal limit','正規極限',r"\frac{K-np}{\sqrt{np(1-p)}}\ \xrightarrow{d}\ N(0,1)")],
 r"With \(n=10\) rows and \(p=0.1\), \(P(K=0)=0.9^{10}\approx0.349\), while the Poisson value with \(\lambda=np=1\) is \(e^{-1}\approx0.368\). Over all bins the total variation distance between the two laws is about \(0.029\), well inside Le Cam's bound \(np^2=0.1\).",
 r"\(n=10\) 段、\(p=0.1\) では \(P(K=0)=0.9^{10}\approx0.349\) で、\(\lambda=np=1\) のポアソン分布の値は \(e^{-1}\approx0.368\) です。すべての箱にわたる2つの分布の全変動距離は約 \(0.029\) で、ル・カムの上界 \(np^2=0.1\) に十分収まっています。",
 r"The pegs are idealized: real balls carry momentum and can skip a peg, so real boards are only approximately binomial. A bias \(p\ne\tfrac12\) stands for a board tilted sideways; the tilt itself is not drawn. The number of balls is scaled so the tallest bin fits the board.",
 r"くぎは理想化しています。実際の玉は運動量をもち、くぎを飛び越すこともあるので、実際のボードは近似的にしか二項分布になりません。偏り \(p\ne\tfrac12\) は横に傾けたボードを表しますが、傾き自体は描いていません。玉の数は、最も高い箱がボードに収まるように調整しています。",
 r'Which approximation suits \(n=16\) rows with \(p=0.05\)?',r'\(n=16\) 段、\(p=0.05\) に合う近似はどちらですか？',
 r"The Poisson law with \(\lambda=np=0.8\): deflections are rare, Le Cam's bound \(np^2=0.04\) is small, and the binomial is far too skewed for the normal curve.",r"\(\lambda=np=0.8\) のポアソン分布です。右へ落ちるのはまれで、ル・カムの上界 \(np^2=0.04\) は小さく、二項分布は正規曲線には歪みすぎているからです。",
 [p('rows',r'Rows \(n\)',r'段数 \(n\)',1,16,1,10),p('p',r'Deflection probability \(p\)',r'右へ落ちる確率 \(p\)',.05,.95,.05,.5),['approx','Compare with','比べる分布',0,1,1,0,[['Normal','正規分布'],['Poisson','ポアソン分布']]]])
t=topic('group-theory','Group theory: symmetry as algebra','群論：対称性を代数にする',r"""A group is a set with an associative operation, an identity element and inverses. The definition is short because it abstracts one thing, symmetry: the symmetries of any object can be composed, composing with doing nothing changes nothing, and every symmetry can be undone. The dihedral group \(D_n\) of the regular \(n\)-gon, with \(n\) rotations and \(n\) reflections, is the running example here, and it already shows the central phenomenon: the order of operations matters, since \(sr=r^{-1}s\).

From the axioms alone come strong counting laws. Lagrange's theorem says the order of a subgroup divides the order of the group, because its cosets cut the group into equal blocks; the orbit-stabilizer theorem says that when a group acts on a set, the size of an orbit times the size of a stabilizer is the order of the group; and Burnside's lemma counts objects up to symmetry by averaging fixed points.

Structure comes from maps. A homomorphism preserves the operation, its kernel is a normal subgroup, a subgroup whose left and right cosets agree, and the first isomorphism theorem identifies the image with the quotient group \(G/\ker\varphi\).

The experiments compose symmetries of a polygon, read multiplication tables, follow orbits, split \(D_n\) into cosets and build quotients, map one cyclic group into another, and turn a tetrahedron and a cube about their axes to count rotations and colorings.""",r"""群とは、結合的な演算、単位元、逆元をもつ集合です。定義が短いのは、それがただ1つのもの、つまり対称性を抽象化しているからです。どんな対象の対称も合成でき、何もしないことと合成しても何も変わらず、どの対称も元に戻せます。正 \(n\) 角形の二面体群 \(D_n\) は \(n\) 個の回転と \(n\) 個の鏡映からなり、ここで一貫して使う例です。この群はすでに中心的な現象を示しています。\(sr=r^{-1}s\) なので、演算の順序が重要なのです。

公理だけから強い数え上げの法則が出てきます。ラグランジュの定理は、部分群の位数が群の位数を割り切ることを述べます。部分群の剰余類が群を同じ大きさのブロックに切り分けるからです。軌道・固定部分群の定理は、群が集合に作用するとき、軌道の大きさと固定部分群の大きさの積が群の位数になることを述べます。バーンサイドの補題は、固定点を平均することで、対称性を除いた対象を数えます。

構造は写像から生まれます。準同型は演算を保ち、その核は正規部分群、つまり左剰余類と右剰余類が一致する部分群で、第1同型定理は像を商群 \(G/\ker\varphi\) と同一視します。

ここでの実験では、多角形の対称を合成し、積の表を読み、軌道をたどり、\(D_n\) を剰余類に分けて商群を作り、巡回群を別の巡回群へ写し、正四面体と立方体を軸のまわりに回して回転と塗り分けを数えます。""",'foundations','Functions and composition, modular arithmetic','関数と合成、合同算術','Thomas Judson · Abstract Algebra: Theory and Applications','https://judsonbooks.org/aata-files/aata-20110810.pdf')
lab(t,'compose','1. Order matters','1. 順序が重要',
 r"""Number the vertices of a regular \(n\)-gon \(0,1,\dots,n-1\) anticlockwise, attach a small flag so that a reflection is visible, and consider two symmetries: \(r\), the rotation by one step, \(2\pi/n\), and \(s\), the reflection in the vertical mirror through vertex \(0\). Every symmetry of the polygon is a composition of these, and the dihedral group they generate has exactly \(2n\) elements: the rotations \(e,r,\dots,r^{n-1}\) and the reflections \(s,rs,\dots,r^{n-1}s\). It is the group with presentation \(D_n=\langle r,s\mid r^n=e,\ s^2=e,\ srs=r^{-1}\rangle\).

Try: Change \(n\) and \(k\) and look for the cases where both orders end in the same position.

The last relation is the important one. Reflecting reverses the sense of rotation, so a rotation after a reflection is the same as the opposite rotation before it: \(sr^k=r^{-k}s\). The two panels apply the same two symmetries in both orders, \(r^k\circ s\) on the left (reflect, then rotate \(k\) steps) and \(s\circ r^k\) on the right.

In 3D the reflection appears honestly as a half turn of the plate about the mirror line, which is why the back of the plate shows afterward. The outlines always coincide, but the labels and the flag end in different places unless \(r^k=r^{-k}\), that is, unless \(n\) divides \(2k\): the identity, and for even \(n\) the half-turn. So \(D_n\) is not commutative for \(n\ge3\), and the readout names both results and the rotation \(r^{2k}\) by which they differ.""",
 r"""正 \(n\) 角形の頂点に反時計回りに \(0,1,\dots,n-1\) と番号を付け、鏡映が見えるように小さな旗を取り付けて、2つの対称を考えます。1ステップ \(2\pi/n\) の回転 \(r\) と、頂点 \(0\) を通る縦の鏡での鏡映 \(s\) です。多角形のどの対称もこれらの合成で、両者が生成する二面体群はちょうど \(2n\) 個の元、つまり回転 \(e,r,\dots,r^{n-1}\) と鏡映 \(s,rs,\dots,r^{n-1}s\) からなります。これは表示 \(D_n=\langle r,s\mid r^n=e,\ s^2=e,\ srs=r^{-1}\rangle\) をもつ群です。

試す：\(n\) と \(k\) を変え、どちらの順序でも同じ位置に終わる場合を探してください。

重要なのは最後の関係式です。鏡映は回転の向きを逆にするので、鏡映の後の回転は、その前の逆向きの回転と同じになります：\(sr^k=r^{-k}s\)。2つの図は同じ2つの対称を両方の順序で施します。左は \(r^k\circ s\)（反転してから \(k\) ステップ回転）、右は \(s\circ r^k\) です。

3Dでは鏡映は鏡の線のまわりの板の半回転として正直に表れるので、その後には板の裏が見えます。輪郭はいつも一致しますが、\(r^k=r^{-k}\)、つまり \(n\) が \(2k\) を割り切るとき（恒等変換と、\(n\) が偶数なら半回転）以外は、ラベルと旗は異なる場所に行き着きます。したがって \(n\ge3\) で \(D_n\) は可換ではなく、読み取り欄は2つの結果とその違いの回転 \(r^{2k}\) を示します。""",
 [('Dihedral group','二面体群',r"D_n=\langle r,s\mid r^n=e,\ s^2=e,\ srs=r^{-1}\rangle"),
  ('Changing the order','順序の交換',r"s\,r^k=r^{-k}s"),
  ('When the order is irrelevant','順序によらない条件',r"r^k\circ s=s\circ r^k\iff n\mid 2k")],
 r"For a square, \(n=4\), and \(k=1\): reflecting then rotating gives \(rs\), which sends vertex \(0\) to \(1\); rotating then reflecting gives \(sr=r^{3}s\), which sends vertex \(0\) to \(3\). They differ by \(r^2\), the half turn. With \(k=2\) the two orders agree, since \(4\mid4\).",
 r"正方形 \(n=4\) で \(k=1\) のとき、反転してから回転すると \(rs\) で、頂点 \(0\) を \(1\) に送ります。回転してから反転すると \(sr=r^{3}s\) で、頂点 \(0\) を \(3\) に送ります。両者は半回転 \(r^2\) だけ異なります。\(k=2\) なら \(4\mid4\) なので2つの順序は一致します。",
 r"An unchanged outline does not mean every vertex stayed put; that is why the labels are there. Composition is written right to left, \(r^k\circ s\) meaning \(s\) first, as for functions.",
 r"輪郭が変わらなくても、各頂点がその場にとどまったとは限りません。ラベルを付けているのはそのためです。合成は関数と同じく右から左へ書き、\(r^k\circ s\) は \(s\) が先という意味です。",
 r'When do the two displayed compositions agree?',r'表示した2つの合成が一致するのはいつですか？',
 r"Exactly when \(r^k=r^{-k}\), that is when \(n\) divides \(2k\): for \(k\equiv0\), and for even \(n\) also for the half turn \(k=n/2\).",r"\(r^k=r^{-k}\)、つまり \(n\) が \(2k\) を割り切るときちょうどです。\(k\equiv0\) のときと、\(n\) が偶数なら半回転 \(k=n/2\) のときです。",
 [p('n',r'Polygon sides \(n\)',r'辺の数 \(n\)',3,8,1,4),p('k',r'Rotation steps \(k\)',r'回転ステップ \(k\)',0,7,1,1)])
lab(t,'table','2. A multiplication table','2. 積の表',
 r"""A finite group is completely described by its multiplication table, the Cayley table: the cell in row \(a\) and column \(b\) holds \(a\cdot b\). For the rotation group \(C_n\) the product is addition of steps modulo \(n\), \(a\cdot b=(a+b)\bmod n\), and the table is the addition table of \(\mathbb Z/n\mathbb Z\): each row is the previous one shifted by one place, and the table is symmetric about its diagonal because addition is commutative.

Try: Click a cell to choose \(a\) and \(b\).

Switching to the full dihedral group \(D_n\) doubles the size. The rule \((r^as^x)(r^bs^y)=r^{a+(-1)^xb}s^{x+y}\) splits the table into four blocks: rotation times rotation is a rotation, and anything involving one reflection is a reflection. The table is no longer symmetric, and the dashed cell marks \(b\cdot a\) when it differs from \(a\cdot b\).

Two properties hold in every group table. Every row and every column contains each element exactly once, a Latin square, because left multiplication by a fixed \(a\) is a bijection whose inverse is multiplication by \(a^{-1}\); so the equation \(ax=b\) always has exactly one solution. And the identity appears in row \(a\) exactly in column \(a^{-1}\), circled in the figure, which is how to read off inverses. In \(D_n\) every reflection is its own inverse, \((r^is)^2=e\), while \(r^i\) has inverse \(r^{n-i}\).""",
 r"""有限群は積の表、つまりケーリー表で完全に記述されます。行 \(a\)、列 \(b\) のセルには \(a\cdot b\) が入ります。回転群 \(C_n\) では積は \(n\) を法とするステップの足し算 \(a\cdot b=(a+b)\bmod n\) で、表は \(\mathbb Z/n\mathbb Z\) の加法表です。各行は前の行を1つずらしたもので、加法は可換なので表は対角線について対称です。

試す：セルをクリックすると \(a\) と \(b\) を選べます。

二面体群 \(D_n\) 全体に切り替えると大きさが2倍になります。規則 \((r^as^x)(r^bs^y)=r^{a+(-1)^xb}s^{x+y}\) は表を4つのブロックに分けます。回転と回転の積は回転で、鏡映を1つ含む積は鏡映です。表はもはや対称ではなく、破線のセルは \(a\cdot b\) と異なるときの \(b\cdot a\) を示します。

どの群の表でも2つの性質が成り立ちます。どの行とどの列にも各元がちょうど1回ずつ現れます（ラテン方陣）。固定した \(a\) を左から掛ける操作は全単射で、その逆は \(a^{-1}\) を掛けることだからです。したがって方程式 \(ax=b\) はいつもちょうど1つの解をもちます。また単位元は行 \(a\) のちょうど列 \(a^{-1}\) に現れ、図では丸で囲んであります。逆元はこうして読み取れます。\(D_n\) ではどの鏡映も自分自身が逆元で \((r^is)^2=e\)、\(r^i\) の逆元は \(r^{n-i}\) です。""",
 [('Rotation group','回転群',r"C_n:\ a\cdot b=(a+b)\bmod n"),
  ('Dihedral group','二面体群',r"D_n:\ (r^as^x)(r^bs^y)=r^{\,a+(-1)^xb}s^{\,x+y}"),
  ('Inverse of a reflection','鏡映の逆元',r"(r^is)^{-1}=r^is")],
 r"In \(C_5\): \(3\cdot4=7\bmod5=2\), and the inverse of \(3\) is \(2\), since \(3+2\equiv0\). In \(D_4\): \(r\cdot s=rs\), but \(s\cdot r=r^{-1}s=r^3s\); and \(rs\cdot rs=r^{1-1}s^2=e\).",
 r"\(C_5\) では \(3\cdot4=7\bmod5=2\) で、\(3+2\equiv0\) なので \(3\) の逆元は \(2\) です。\(D_4\) では \(r\cdot s=rs\) ですが \(s\cdot r=r^{-1}s=r^3s\) で、\(rs\cdot rs=r^{1-1}s^2=e\) です。",
 r"The rotation subgroup is commutative, but the full dihedral group is not for \(n\ge3\). A table can be a Latin square without coming from a group: associativity is the hard axiom to see in a table.",
 r"回転部分群は可換ですが、\(n\ge3\) では二面体群全体は可換ではありません。ラテン方陣であっても群から来るとは限りません。表から見て取りにくいのは結合法則です。",
 'Why does each row contain every group element exactly once?','各行にすべての元がちょうど1回ずつ現れるのはなぜですか？',
 r"Row \(a\) lists \(ab\) for all \(b\). If \(ab=ab'\), multiplying by \(a^{-1}\) gives \(b=b'\), so the entries are distinct, and there are \(|G|\) of them.",r"行 \(a\) はすべての \(b\) についての \(ab\) を並べたものです。\(ab=ab'\) なら \(a^{-1}\) を掛けて \(b=b'\) となるので、成分は互いに異なり、それが \(|G|\) 個あります。",
 [['group','Group','群',0,1,1,0,[[r'Rotations \(C_n\)',r'回転群 \(C_n\)'],[r'Dihedral \(D_n\)',r'二面体群 \(D_n\)']]],p('n',r'Polygon sides \(n\)',r'辺の数 \(n\)',3,8,1,5),p('a',r'Row \(a\)',r'行 \(a\)',0,15,1,3),p('b',r'Column \(b\)',r'列 \(b\)',0,15,1,4)])
lab(t,'orbit','3. Orbits, stabilizers, and cosets','3. 軌道・固定部分群・剰余類',
 r"""A group acts on a set when each element moves the points of the set in a way compatible with composition: here a subgroup \(G\) of \(D_n\) moves the \(n\) vertices. The orbit of a vertex \(x\), \(Gx=\{gx:g\in G\}\), is everywhere \(x\) can be sent, and its stabilizer \(G_x=\{g:gx=x\}\) is the subgroup that leaves it in place.

Try: Generate \(G\) from the rotation \(r^k\), and optionally the reflection \(s\), and click a vertex.

The orbit-stabilizer theorem says \(|Gx|\cdot|G_x|=|G|\), and the right panel shows why: sort the elements of \(G\) by where they send \(x\). Two elements \(g,h\) send \(x\) to the same place exactly when \(g^{-1}h\) fixes \(x\), that is when \(h\in gG_x\), so each column is a left coset of the stabilizer, all columns have \(|G_x|\) elements, and there is one column per orbit point.

For the cyclic group \(\langle r^k\rangle\) every stabilizer is trivial, so every orbit has \(|G|=n/\gcd(n,k)\) points, and the \(n\) vertices fall into \(\gcd(n,k)\) orbits: the arrows of \(r^k\) trace \(\gcd(n,k)\) separate polygons. Adding \(s\) doubles the group; now a vertex on the mirror line is fixed by a reflection, its stabilizer has two elements, and when \(n\) is even the orbits can have different sizes, yet the product rule holds for every vertex. The same counting proves Lagrange's theorem and, averaged over the group, Burnside's lemma.""",
 r"""群が集合に作用するとは、各元が合成と両立するしかたで集合の点を動かすことです。ここでは \(D_n\) の部分群 \(G\) が \(n\) 個の頂点を動かします。頂点 \(x\) の軌道 \(Gx=\{gx:g\in G\}\) は \(x\) を送れる場所全体で、固定部分群 \(G_x=\{g:gx=x\}\) はそれをその場に保つ部分群です。

試す：回転 \(r^k\) から、必要なら鏡映 \(s\) も加えて \(G\) を生成し、頂点をクリックしてください。

軌道・固定部分群の定理は \(|Gx|\cdot|G_x|=|G|\) を述べ、右の図がその理由を示します。\(G\) の元を \(x\) の行き先で分類するのです。2つの元 \(g,h\) が \(x\) を同じ場所に送るのは \(g^{-1}h\) が \(x\) を固定するとき、つまり \(h\in gG_x\) のときちょうどなので、各列は固定部分群の左剰余類で、どの列も \(|G_x|\) 個の元をもち、列は軌道の点ごとに1つあります。

巡回群 \(\langle r^k\rangle\) ではどの固定部分群も自明なので、どの軌道も \(|G|=n/\gcd(n,k)\) 個の点をもち、\(n\) 個の頂点は \(\gcd(n,k)\) 個の軌道に分かれます。\(r^k\) の矢印は \(\gcd(n,k)\) 個の別々の多角形を描きます。\(s\) を加えると群は2倍になります。鏡の線上の頂点は鏡映で固定され、その固定部分群は2個の元をもち、\(n\) が偶数なら軌道の大きさが異なり得ますが、それでも積の法則はどの頂点でも成り立ちます。同じ数え上げがラグランジュの定理を証明し、群全体で平均するとバーンサイドの補題になります。""",
 [('Order of a rotation','回転の位数',r"|\langle r^k\rangle|=\frac n{\gcd(n,k)}"),
  ('Orbit-stabilizer theorem','軌道・固定部分群の定理',r"|Gx|\cdot|G_x|=|G|"),
  ('Same image','行き先が同じ条件',r"gx=hx\iff h\in gG_x")],
 r"For \(n=6\), \(k=2\): \(\langle r^2\rangle=\{e,r^2,r^4\}\) has order \(3\), and the orbits are \(\{0,2,4\}\) and \(\{1,3,5\}\). Adding \(s\) gives a group of order \(6\); the orbit of \(0\) is still \(\{0,2,4\}\), with stabilizer \(\{e,s\}\), and \(3\cdot2=6\).",
 r"\(n=6\)、\(k=2\) では \(\langle r^2\rangle=\{e,r^2,r^4\}\) の位数は \(3\) で、軌道は \(\{0,2,4\}\) と \(\{1,3,5\}\) です。\(s\) を加えると位数 \(6\) の群になり、\(0\) の軌道は依然として \(\{0,2,4\}\)、固定部分群は \(\{e,s\}\) で、\(3\cdot2=6\) です。",
 r"For the rotation subgroup every stabilizer is trivial; once the reflection is included, a vertex on the mirror line is fixed by \(s\), and orbits can have different sizes.",
 r"回転部分群では固定部分群はいつも自明ですが、反転を含めると鏡の線上の頂点は \(s\) で固定され、軌道の大きさが異なり得ます。",
 r'How many orbits does the rotation subgroup \(\langle r^k\rangle\) have?',r'回転部分群 \(\langle r^k\rangle\) の軌道はいくつありますか？',
 r"\(\gcd(n,k)\): each orbit has \(n/\gcd(n,k)\) vertices, the order of the subgroup.",r"\(\gcd(n,k)\) 個です。各軌道は部分群の位数と同じ \(n/\gcd(n,k)\) 個の頂点からなります。",
 [p('n',r'Vertices \(n\)',r'頂点数 \(n\)',3,12,1,6),p('k',r'Generator steps \(k\)',r'生成元のステップ \(k\)',0,11,1,2),['refl','Generators','生成元',0,1,1,0,[[r'\(r^k\) only',r'\(r^k\) のみ'],[r'\(r^k\) and \(s\)',r'\(r^k\) と \(s\)']]],p('x',r'Vertex \(x\)',r'頂点 \(x\)',0,11,1,0)])
lab(t,'gt-lagrange',"4. Lagrange's theorem, normal subgroups and quotient groups","4. ラグランジュの定理・正規部分群・商群",
 r"""For a subgroup \(H\) of a group \(G\), the left coset of \(g\) is \(gH=\{gh:h\in H\}\). Two left cosets are either equal or disjoint, since if \(gh=g'h'\) then \(g'=gh h'^{-1}\in gH\) and so \(g'H=gH\); and each has exactly \(|H|\) elements, because \(h\mapsto gh\) is a bijection. So the cosets cut \(G\) into blocks of equal size, and counting gives Lagrange's theorem: \(|G|=[G:H]\,|H|\), where the index \([G:H]\) is the number of cosets.

Try: Click any element to move \(g\).

The left panel shows the left cosets of the chosen subgroup of \(D_n\) as columns. A first consequence: the order of any element divides \(|G|\), since it is the order of the cyclic subgroup it generates.

Right cosets \(Hg\) also partition \(G\), shown on the right, but they need not be the same blocks. For \(H=\langle s\rangle\) in \(D_4\), \(rH=\{r,rs\}\) while \(Hr=\{r,sr\}=\{r,r^3s\}\). The subgroups for which left and right cosets agree, \(gH=Hg\) for every \(g\), or equivalently \(gHg^{-1}=H\), are called normal.

Exactly for these the cosets can be multiplied, \((aH)(bH)=abH\), independently of the chosen representatives, and they form the quotient group \(G/H\), tabulated below when it is small. Every rotation subgroup \(\langle r^d\rangle\) is normal, because conjugating a rotation gives a rotation, and \(D_n/\langle r^d\rangle\) is a dihedral group of order \(2\gcd(n,d)\). Any subgroup of index \(2\) is normal, since its two left and two right cosets are both \(H\) and its complement.""",
 r"""群 \(G\) の部分群 \(H\) について、\(g\) の左剰余類は \(gH=\{gh:h\in H\}\) です。2つの左剰余類は一致するか互いに素かのどちらかです。\(gh=g'h'\) なら \(g'=gh h'^{-1}\in gH\) となり \(g'H=gH\) だからです。また \(h\mapsto gh\) は全単射なので、どれもちょうど \(|H|\) 個の元をもちます。したがって剰余類は \(G\) を同じ大きさのブロックに切り分け、数えるとラグランジュの定理 \(|G|=[G:H]\,|H|\) が得られます。ここで指数 \([G:H]\) は剰余類の個数です。

試す：元をクリックすると \(g\) が動きます。

左の図は、選んだ \(D_n\) の部分群の左剰余類を列として示しています。最初の帰結として、どの元の位数も \(|G|\) を割り切ります。それはその元が生成する巡回部分群の位数だからです。

右剰余類 \(Hg\) も \(G\) を分割し、右の図に示しましたが、同じブロックになるとは限りません。\(D_4\) の \(H=\langle s\rangle\) では \(rH=\{r,rs\}\) ですが、\(Hr=\{r,sr\}=\{r,r^3s\}\) です。左右の剰余類が一致する部分群、つまりすべての \(g\) で \(gH=Hg\)、同じことですが \(gHg^{-1}=H\) となる部分群を正規部分群といいます。

ちょうどこのときに剰余類どうしを代表元の選び方によらず \((aH)(bH)=abH\) と掛けることができ、それらは商群 \(G/H\) をなします。小さいときは下に表で示します。回転を共役しても回転なので、回転の部分群 \(\langle r^d\rangle\) はどれも正規で、\(D_n/\langle r^d\rangle\) は位数 \(2\gcd(n,d)\) の二面体群です。指数 \(2\) の部分群は、2つの左剰余類も2つの右剰余類も \(H\) とその補集合なので、常に正規です。""",
 [("Lagrange's theorem",'ラグランジュの定理',r"|G|=[G:H]\,|H|"),
  ('Cosets are equal or disjoint','剰余類は一致か互いに素',r"gH\cap g'H\neq\varnothing\Rightarrow gH=g'H"),
  ('Normal subgroup','正規部分群',r"\begin{aligned}H\trianglelefteq G&\iff gHg^{-1}=H\ \forall g\\&\iff (aH)(bH)=abH\\&\qquad\quad\ \text{well defined}\end{aligned}")],
 r"In \(D_4\) (order \(8\)), \(H=\langle r^2\rangle=\{e,r^2\}\) has \(4\) cosets: \(H\), \(rH=\{r,r^3\}\), \(sH=\{s,r^2s\}\), \(rsH=\{rs,r^3s\}\). It is normal, and \(G/H\) has order \(4\) with every element squaring to \(H\): the Klein four-group. By contrast \(\langle s\rangle\) also has \(4\) cosets, but \(rsr^{-1}=r^2s\notin\langle s\rangle\), so it is not normal.",
 r"\(D_4\)（位数 \(8\)）で \(H=\langle r^2\rangle=\{e,r^2\}\) の剰余類は \(H\)、\(rH=\{r,r^3\}\)、\(sH=\{s,r^2s\}\)、\(rsH=\{rs,r^3s\}\) の \(4\) 個です。これは正規で、\(G/H\) は位数 \(4\) でどの元も2乗すると \(H\) になる群、つまりクラインの四元群です。対照的に \(\langle s\rangle\) も剰余類は \(4\) 個ですが、\(rsr^{-1}=r^2s\notin\langle s\rangle\) なので正規ではありません。",
 r"The converse of Lagrange's theorem is false: the alternating group \(A_4\) of order \(12\) has no subgroup of order \(6\). Normality is a property of a subgroup inside a particular group, not of the subgroup alone.",
 r"ラグランジュの定理の逆は成り立ちません。位数 \(12\) の交代群 \(A_4\) には位数 \(6\) の部分群がありません。正規性は部分群だけの性質ではなく、特定の群の中での部分群の性質です。",
 r'Why can cosets of \(\langle s\rangle\) in \(D_n\) not be multiplied, for \(n\ge3\)?',r'\(n\ge3\) のとき、\(D_n\) における \(\langle s\rangle\) の剰余類どうしを掛けられないのはなぜですか？',
 r"Because \(\langle s\rangle\) is not normal: \(eH=sH\), but \((eH)(rH)=rH\) while \((sH)(rH)=srH=r^{-1}sH\ne rH\). The product depends on the representative.",r"\(\langle s\rangle\) が正規でないからです。\(eH=sH\) なのに、\((eH)(rH)=rH\) で \((sH)(rH)=srH=r^{-1}sH\ne rH\) です。積が代表元に依存してしまいます。",
 [p('n',r'Polygon sides \(n\) (group \(D_n\))',r'辺の数 \(n\)（群 \(D_n\)）',3,8,1,4),['sub',r'Subgroup \(H\)',r'部分群 \(H\)',0,2,1,0,[[r'\(\langle r^d\rangle\)',r'\(\langle r^d\rangle\)'],[r'\(\langle r^d,s\rangle\)',r'\(\langle r^d,s\rangle\)'],[r'\(\langle s\rangle\)',r'\(\langle s\rangle\)']]],p('d',r'Rotation exponent \(d\)',r'回転の指数 \(d\)',1,8,1,2),p('g',r'Element \(g\)',r'元 \(g\)',0,15,1,1)])
lab(t,'gt-homomorphism','5. Homomorphisms and the first isomorphism theorem','5. 準同型と第1同型定理',
 r"""A homomorphism \(\varphi\colon G\to K\) is a map that respects the operation, \(\varphi(ab)=\varphi(a)\varphi(b)\). It sends the identity to the identity and inverses to inverses, and two subgroups come with it: the kernel \(\ker\varphi=\{g:\varphi(g)=e\}\) and the image \(\operatorname{im}\varphi=\varphi(G)\). The kernel is always normal, since \(\varphi(gkg^{-1})=\varphi(g)\varphi(g)^{-1}=e\), and \(\varphi\) is injective exactly when the kernel is trivial.

Try: Click a top point to follow its fiber.

The fibers of \(\varphi\), the sets of elements with the same image, are exactly the cosets of the kernel: \(\varphi(a)=\varphi(b)\) if and only if \(a^{-1}b\in\ker\varphi\). That is the first isomorphism theorem: \(G/\ker\varphi\to\operatorname{im}\varphi\), \(g\ker\varphi\mapsto\varphi(g)\), is a well-defined isomorphism, and in particular \(|G|=|\ker\varphi|\cdot|\operatorname{im}\varphi|\) for finite \(G\).

The experiment uses the simplest family, \(\varphi\colon\mathbb Z_n\to\mathbb Z_m\), \(x\mapsto ax\bmod m\). The rule respects addition automatically, but it is a function on \(\mathbb Z_n\) only if \(x\) and \(x+n\) have the same image, that is if \(m\mid an\); otherwise the figure reports the conflict. The image is the subgroup generated by \(\gcd(a,m)\), of order \(m/\gcd(a,m)\), and the bottom panel shows each coset of the kernel landing on a single image point.

Other examples to keep in mind: the sign map \(D_n\to\{\pm1\}\), whose kernel is the rotations; the determinant \(GL_n\to\mathbb R^{\times}\), whose kernel is \(SL_n\); and \(\exp\colon(\mathbb R,+)\to(\mathbb R_{>0},\times)\), an isomorphism.""",
 r"""準同型 \(\varphi\colon G\to K\) とは演算を保つ写像、つまり \(\varphi(ab)=\varphi(a)\varphi(b)\) を満たす写像です。単位元を単位元に、逆元を逆元に送り、2つの部分群を伴います。核 \(\ker\varphi=\{g:\varphi(g)=e\}\) と像 \(\operatorname{im}\varphi=\varphi(G)\) です。\(\varphi(gkg^{-1})=\varphi(g)\varphi(g)^{-1}=e\) なので核は常に正規で、\(\varphi\) が単射なのは核が自明なときちょうどです。

試す：上の点をクリックするとそのファイバーをたどれます。

\(\varphi\) のファイバー、つまり像が同じ元の集合は、ちょうど核の剰余類です。\(\varphi(a)=\varphi(b)\) と \(a^{-1}b\in\ker\varphi\) は同値だからです。これが第1同型定理です。\(G/\ker\varphi\to\operatorname{im}\varphi\)、\(g\ker\varphi\mapsto\varphi(g)\) はうまく定義された同型で、特に有限の \(G\) では \(|G|=|\ker\varphi|\cdot|\operatorname{im}\varphi|\) です。

この実験では最も簡単な族 \(\varphi\colon\mathbb Z_n\to\mathbb Z_m\)、\(x\mapsto ax\bmod m\) を使います。この規則は自動的に加法を保ちますが、\(\mathbb Z_n\) 上の関数になるのは \(x\) と \(x+n\) の像が同じとき、つまり \(m\mid an\) のときだけです。そうでなければ図はその食い違いを報告します。像は \(\gcd(a,m)\) が生成する部分群で位数は \(m/\gcd(a,m)\) です。下の図は核の各剰余類が像の1点に落ちる様子を示します。

ほかに覚えておきたい例として、核が回転全体である符号写像 \(D_n\to\{\pm1\}\)、核が \(SL_n\) である行列式 \(GL_n\to\mathbb R^{\times}\)、同型である \(\exp\colon(\mathbb R,+)\to(\mathbb R_{>0},\times)\) があります。""",
 [('Homomorphism','準同型',r"\varphi(ab)=\varphi(a)\varphi(b)"),
  ('First isomorphism theorem','第1同型定理',r"G/\ker\varphi\;\cong\;\operatorname{im}\varphi"),
  ('Counting','位数の関係',r"|G|=|\ker\varphi|\cdot|\operatorname{im}\varphi|"),
  ('Maps between cyclic groups','巡回群の間の写像',r"\begin{aligned}&\mathbb Z_n\to\mathbb Z_m,\ x\mapsto ax\ \text{well defined}\\&\quad\iff m\mid an\end{aligned}")],
 r"For \(\varphi\colon\mathbb Z_{12}\to\mathbb Z_8\), \(x\mapsto2x\): \(8\mid24\), so it is well defined. The image is \(\{0,2,4,6\}\), of order \(8/\gcd(2,8)=4\), the kernel is \(\{0,4,8\}\), and \(3\cdot4=12\). The fiber of \(1\) is \(1+\ker\varphi=\{1,5,9\}\), all sent to \(2\). By contrast \(x\mapsto x\) from \(\mathbb Z_{12}\) to \(\mathbb Z_8\) is not a function: \(0=12\) in \(\mathbb Z_{12}\) but \(12\bmod8=4\).",
 r"\(\varphi\colon\mathbb Z_{12}\to\mathbb Z_8\)、\(x\mapsto2x\) では \(8\mid24\) なので、うまく定義されます。像は位数 \(8/\gcd(2,8)=4\) の \(\{0,2,4,6\}\)、核は \(\{0,4,8\}\) で、\(3\cdot4=12\) です。\(1\) のファイバーは \(1+\ker\varphi=\{1,5,9\}\) で、すべて \(2\) に送られます。対照的に \(\mathbb Z_{12}\) から \(\mathbb Z_8\) への \(x\mapsto x\) は関数ではありません。\(\mathbb Z_{12}\) では \(0=12\) なのに \(12\bmod8=4\) だからです。",
 r"A formula on representatives defines a map on a quotient only if it gives the same answer for every representative; checking this is the first step with any map out of \(\mathbb Z_n\) or out of a quotient group.",
 r"代表元についての式が商の上の写像を定めるのは、どの代表元でも同じ答えを与えるときだけです。\(\mathbb Z_n\) や商群からの写像では、まずこれを確かめます。",
 r'Why is the kernel of a homomorphism always a normal subgroup?',r'準同型の核がいつも正規部分群なのはなぜですか？',
 r"If \(\varphi(k)=e\), then \(\varphi(gkg^{-1})=\varphi(g)\,e\,\varphi(g)^{-1}=e\), so \(g(\ker\varphi)g^{-1}\subseteq\ker\varphi\) for every \(g\).",r"\(\varphi(k)=e\) なら \(\varphi(gkg^{-1})=\varphi(g)\,e\,\varphi(g)^{-1}=e\) なので、すべての \(g\) で \(g(\ker\varphi)g^{-1}\subseteq\ker\varphi\) となるからです。",
 [p('n',r'Domain \(\mathbb Z_n\), \(n\)',r'定義域 \(\mathbb Z_n\) の \(n\)',2,24,1,12),p('m',r'Codomain \(\mathbb Z_m\), \(m\)',r'終域 \(\mathbb Z_m\) の \(m\)',2,24,1,8),p('a',r'Multiplier \(a\)',r'掛ける数 \(a\)',0,23,1,2),p('x',r'Element \(x\)',r'元 \(x\)',0,23,1,1)])
lab(t,'gt-cube','6. The rotation groups of the tetrahedron and the cube','6. 正四面体と立方体の回転群',
 r"""The rotations that carry a solid onto itself form a group, and for the Platonic solids these groups are small enough to list completely.

Try: Choose an axis and a turn, press Play, and compare the face permutation with the readout.

A cube has three kinds of axis. Through the centers of opposite faces there are \(3\) axes with turns of \(90^\circ\), \(180^\circ\) and \(270^\circ\), giving \(9\) rotations; through opposite vertices there are \(4\) axes with turns of \(120^\circ\) and \(240^\circ\), giving \(8\); through the midpoints of opposite edges there are \(6\) axes with a single half turn each, giving \(6\). With the identity that is \(24\) rotations.

The orbit-stabilizer theorem confirms the count without listing anything: a rotation can carry face \(1\) to any of the \(6\) faces, and exactly \(4\) rotations keep it in place, so \(|G|=6\cdot4=24\). The same count with vertices gives \(8\cdot3\) and with edges \(12\cdot2\). This group is isomorphic to \(S_4\), acting on the four long diagonals.

For the regular tetrahedron, vertex-to-face axes give \(8\) rotations of \(120^\circ\) and \(240^\circ\) and edge-midpoint axes give \(3\) half turns: \(12\) in all, \(4\cdot3\), the alternating group \(A_4\). Each rotation permutes the faces, and its cycles count fixed colorings: a coloring of the faces with \(c\) colors is unchanged by a rotation exactly when each cycle of faces is one color, so it fixes \(c^{\#\text{cycles}}\) colorings. Burnside's lemma averages this over the group: the cube has \(\frac1{24}(c^6+3c^4+12c^3+8c^2)\) colorings up to rotation, \(10\) for two colors.""",
 r"""立体をそれ自身に重ねる回転は群をなし、プラトンの立体ではこれらの群はすべてを書き出せるほど小さいものです。

試す：軸と回転を選んで再生し、面の置換を読み取り欄と比べてください。

立方体には3種類の軸があります。向かい合う面の中心を通る軸が \(3\) 本あり、\(90^\circ\)、\(180^\circ\)、\(270^\circ\) の回転で \(9\) 個、向かい合う頂点を通る軸が \(4\) 本あり、\(120^\circ\) と \(240^\circ\) の回転で \(8\) 個、向かい合う辺の中点を通る軸が \(6\) 本あり、それぞれ半回転1つで \(6\) 個です。恒等変換とあわせて \(24\) 個の回転です。

軌道・固定部分群の定理を使えば、書き出さなくてもこの数が確かめられます。回転は面 \(1\) を \(6\) 個の面のどれにでも移せ、その場に保つ回転はちょうど \(4\) 個なので、\(|G|=6\cdot4=24\) です。頂点で数えると \(8\cdot3\)、辺で数えると \(12\cdot2\) になります。この群は4本の長い対角線に作用する \(S_4\) と同型です。

正四面体では、頂点と面を結ぶ軸が \(120^\circ\) と \(240^\circ\) の回転を \(8\) 個、辺の中点を結ぶ軸が半回転を \(3\) 個与え、全部で \(12=4\cdot3\) 個、交代群 \(A_4\) です。各回転は面を入れ替え、そのサイクルが固定される塗り方を数えます。\(c\) 色での面の塗り方が回転で変わらないのは面のどのサイクルも1色のときちょうどなので、回転は \(c^{\#\text{サイクル}}\) 通りの塗り方を固定します。バーンサイドの補題はこれを群全体で平均します。立方体の回転で同じものを除いた塗り方は \(\frac1{24}(c^6+3c^4+12c^3+8c^2)\) 通りで、2色なら \(10\) 通りです。""",
 [('Cube','立方体',r"\begin{aligned}|G_{\text{cube}}|&=1+9+8+6\\&=6\cdot4=24=|S_4|\end{aligned}"),
  ('Tetrahedron','正四面体',r"\begin{aligned}|G_{\text{tet}}|&=1+8+3\\&=4\cdot3=12=|A_4|\end{aligned}"),
  ("Burnside's lemma",'バーンサイドの補題',r"\begin{aligned}&\#\{\text{colorings}\}/G\\&\quad{}=\frac1{|G|}\sum_{g\in G}c^{\#\text{cycles}(g)}\end{aligned}")],
 r"A \(90^\circ\) turn about the axis through faces \(1\) and \(6\) fixes those two faces and cycles the four side faces, cycle type \((4)(1)(1)\), so it fixes \(c^3\) colorings. A \(120^\circ\) turn about a vertex axis cycles the three faces at each end, \((3)(3)\), and fixes \(c^2\). For \(c=2\): \(\frac1{24}(64+3\cdot16+12\cdot8+8\cdot4)=\frac{240}{24}=10\).",
 r"面 \(1\) と \(6\) を通る軸のまわりの \(90^\circ\) 回転はその2面を固定し、側面の4面を巡回させるのでサイクル型は \((4)(1)(1)\) で、\(c^3\) 通りの塗り方を固定します。頂点の軸のまわりの \(120^\circ\) 回転は両端の3面ずつを巡回させ \((3)(3)\) で、\(c^2\) 通りを固定します。\(c=2\) では \(\frac1{24}(64+3\cdot16+12\cdot8+8\cdot4)=\frac{240}{24}=10\) です。",
 r"These are rotations only. Including reflections doubles each group (to orders \(48\) and \(24\)) and changes the colorings count, since a mirror image then counts as the same coloring.",
 r"ここで扱うのは回転だけです。鏡映を含めると各群は2倍（位数 \(48\) と \(24\)）になり、鏡像を同じ塗り方とみなすので塗り方の数も変わります。",
 r'Why does a cube have exactly \(24\) rotational symmetries?',r'立方体の回転対称がちょうど \(24\) 個なのはなぜですか？',
 r"A rotation can send a given face to any of the \(6\) faces, and once that face is placed, \(4\) rotations about its axis remain: orbit-stabilizer gives \(6\cdot4=24\).",r"回転はある面を \(6\) 個の面のどれにでも送れ、その面の位置が決まると、その軸のまわりの回転が \(4\) 個残ります。軌道・固定部分群の定理から \(6\cdot4=24\) です。",
 [['solid','Solid','立体',0,1,1,1,[['Tetrahedron','正四面体'],['Cube','立方体']]],p('axis',r'Axis','軸',1,13,1,1),p('k',r'Turn \(k\) (multiples of the smallest)',r'回転 \(k\)（最小の回転の倍数）',1,3,1,1),p('c',r'Colors \(c\) for counting',r'数え上げの色数 \(c\)',1,4,1,2)])
t=topic('algebraic-topology','Algebraic topology: detecting holes','代数的位相幾何：穴を見つける',r"""Algebraic topology attaches algebraic objects to spaces, so that spaces that can be deformed into each other get the same algebra and spaces with different algebra cannot be. Homology is the workhorse. Cut a space into simplices, record how they fit together with boundary matrices, and the identity \(\partial\circ\partial=0\) lets one count the cycles that bound nothing: \(\beta_0\) components, \(\beta_1\) independent loops around holes, \(\beta_2\) enclosed cavities.

The Euler characteristic, the alternating sum of the Betti numbers, is the oldest invariant of all. The coefficients matter: with integer coefficients homology can carry torsion, which rational coefficients erase and two-element coefficients double.

Applied to data, persistent homology follows holes across scales and records them in barcodes and persistence diagrams. And the invariants constrain maps: Brouwer's fixed-point theorem and the Borsuk–Ulam theorem both rest on the fact that a circle cannot be shrunk to a point without leaving it. The general machinery of chain complexes, exact sequences and Mayer–Vietoris has its own entry on homology.

The experiments build a complex simplex by simplex, follow holes in a point cloud across scales, watch the Euler characteristic as a surface is assembled, compute the homology of the Klein bottle and the projective plane over three coefficient rings, find two antipodal points of a sphere with the same weather, and locate a fixed point with Sperner's lemma.""",r"""代数的位相幾何は空間に代数的な対象を対応させます。変形で移り合う空間には同じ代数が対応し、代数が異なる空間どうしは変形で移り合えません。その主力がホモロジーです。空間を単体に切り分け、それらのつながり方を境界行列に記録すると、恒等式 \(\partial\circ\partial=0\) によって何の境界でもないサイクルを数えられます。\(\beta_0\) は連結成分、\(\beta_1\) は穴を回る独立なループ、\(\beta_2\) は閉じた空洞の数です。

ベッチ数の交代和であるオイラー標数は、最も古い不変量です。係数も重要です。整数係数のホモロジーはねじれをもつことがあり、有理数係数ではそれが消え、2元体係数では倍になって現れます。

データに応用すると、パーシステントホモロジーが尺度を変えながら穴を追い、バーコードとパーシステンス図に記録します。さらに不変量は写像を制約します。ブラウワーの不動点定理もボルスク・ウラムの定理も、円周はそれ自身から離れずに1点に縮められないという事実に基づいています。チェイン複体、完全系列、マイヤー・ヴィートリスといった一般的な道具には、ホモロジーの独立した項目があります。

ここでの実験では、単体を1つずつ加えて複体を作り、点群の穴を尺度を変えて追い、曲面を組み立てながらオイラー標数を見守り、クラインの壺と射影平面のホモロジーを3つの係数環で計算し、球面上で天気の同じ対蹠点の組を見つけ、シュペルナーの補題で不動点を探します。""",'geometry','Sets, graphs, and elementary linear algebra','集合・グラフ・初歩的な線形代数','Allen Hatcher · Algebraic Topology, Chapter 2','https://pi.math.cornell.edu/~hatcher/AT/ATpage.html')
lab(t,'complex','1. Build a complex','1. 複体を作る',
 r"""A simplicial complex is built from vertices, edges and triangles glued along shared faces, and homology measures its holes with linear algebra. The boundary map \(\partial_1\) sends an edge to its two endpoints and \(\partial_2\) sends a triangle to its three edges. Over the two-element field \(\mathbb F_2\) signs do not matter, so each column of a boundary matrix simply marks the faces of one simplex.

Try: Build a square one simplex at a time: four vertices, the four sides, a diagonal, then the two triangles.

A 1-cycle is a set of edges with \(\partial_1=0\), such as a closed loop; a boundary is a cycle of the form \(\partial_2\) of some triangles. The identity \(\partial_1\partial_2=0\), the boundary of a boundary is empty, makes every boundary a cycle, and the homology \(H_1=\ker\partial_1/\operatorname{im}\partial_2\) counts the cycles that are not boundaries: the loops around holes. Its dimension \(\beta_1\), and \(\beta_0\), the number of components, follow from ranks by the formulas below.

Beside the picture are the two boundary matrices, with the newest column highlighted. Each new edge either joins two components, raising \(\operatorname{rank}\partial_1\) and lowering \(\beta_0\), or closes a cycle, raising \(\beta_1\). Each new face raises \(\operatorname{rank}\partial_2\) and turns one cycle into a boundary. The highlighted loops are cycles that bound nothing.""",
 r"""単体複体は頂点・辺・三角形を共通の面に沿って貼り合わせて作られ、ホモロジーはその穴を線形代数で測ります。境界写像 \(\partial_1\) は辺をその2つの端点に、\(\partial_2\) は三角形をその3辺に送ります。2元体 \(\mathbb F_2\) 上では符号は関係ないので、境界行列の各列は1つの単体の面に印をつけるだけです。

試す：正方形を単体1つずつ組み立てます。4つの頂点、4辺、対角線、最後に2枚の三角形です。

1サイクルとは閉じたループのように \(\partial_1=0\) となる辺の集まりで、境界とはいくつかの三角形の \(\partial_2\) の形をしたサイクルです。恒等式 \(\partial_1\partial_2=0\)、つまり境界の境界は空であることから、境界はすべてサイクルです。ホモロジー \(H_1=\ker\partial_1/\operatorname{im}\partial_2\) は境界でないサイクル、つまり穴を回るループを数えます。その次元 \(\beta_1\) と連結成分の数 \(\beta_0\) は、下の式のように階数から求まります。

図の横には2つの境界行列を示し、最新の列を強調しています。新しい辺は2つの連結成分をつないで \(\operatorname{rank}\partial_1\) を増やし \(\beta_0\) を減らすか、閉路を閉じて \(\beta_1\) を増やします。新しい面は \(\operatorname{rank}\partial_2\) を増やし、閉路を1つ境界に変えます。強調したループは何の境界でもないサイクルです。""",
 [('Components','連結成分の数',r"\beta_0=V-\operatorname{rank}\partial_1"),
  ('Independent loops','独立なループの数',r"\beta_1=E-\operatorname{rank}\partial_1-\operatorname{rank}\partial_2")],
 r"After the four sides, \(V=4\), \(E=4\) and \(\operatorname{rank}\partial_1=3\), so \(\beta_0=1\) and \(\beta_1=1\). The diagonal makes \(\beta_1=2\), and the two triangles bring it back to 0.",
 r"4辺を加えた後は \(V=4\)、\(E=4\)、\(\operatorname{rank}\partial_1=3\) なので \(\beta_0=1\)、\(\beta_1=1\) です。対角線で \(\beta_1=2\) になり、2枚の三角形で0に戻ります。",
 r"A drawn loop is not necessarily a homological hole: it may bound a filled surface.",
 r"描かれた閉路が必ずホモロジーの穴を表すとは限りません。埋まった面の境界かもしれません。",
 'Why does filling a face never change the number of components?','面を埋めても連結成分の数が変わらないのはなぜですか？',
 r"\(\beta_0=V-\operatorname{rank}\partial_1\) does not involve faces at all: a face's boundary already lies in one component.",r"\(\beta_0=V-\operatorname{rank}\partial_1\) には面が現れないからです。面の境界はすでに1つの連結成分に含まれています。",
 [p('stage','Construction stage','構成段階',0,7,1,4)])
lab(t,'filtration','2. Holes across scales: barcodes and persistence diagrams','2. 尺度を変えて穴を見る：バーコードとパーシステンス図',
 r"""Data arrive as points, not complexes, and persistent homology finds the holes in a point cloud without committing to a single scale. Put a disk of diameter \(\varepsilon\) around each point, join two points when their disks touch, and fill every triangle whose three edges are present. This is the Vietoris–Rips complex \(R_\varepsilon\), and the complexes are nested, \(R_\varepsilon\subseteq R_{\varepsilon'}\) for \(\varepsilon\le\varepsilon'\): a filtration.

Try: Drag the points to reshape the cloud, and watch the long \(H_1\) bar shrink and its point fall toward the diagonal as the circle is broken.

As \(\varepsilon\) grows, components merge and loops are born and later filled. Each homology class has a birth scale \(b\) and a death scale \(d\), found by reducing the boundary matrix of the whole filtration over \(\mathbb F_2\), one column at a time in order of appearance. The barcode draws each class as a bar from \(b\) to \(d\); the persistence diagram plots it as the point \((b,d)\) above the diagonal.

At the threshold \(\varepsilon\) the Betti numbers count the bars that cross the vertical line, or equivalently the points of the diagram in the shaded quadrant \(b\le\varepsilon<d\). Points far from the diagonal are robust features of the cloud and points near it are noise. The stability theorem makes this precise: moving every data point by at most \(\delta\) changes each pairwise distance by at most \(2\delta\), and moves the diagram by at most \(2\delta\) in the bottleneck distance.""",
 r"""データは複体ではなく点として与えられます。パーシステントホモロジーは、1つの尺度に決めることなく点群の穴を見つけます。各点のまわりに直径 \(\varepsilon\) の円板を置き、円板が触れ合う2点を結び、3辺がそろった三角形をすべて埋めます。これがヴィートリス・リップス複体 \(R_\varepsilon\) で、\(\varepsilon\le\varepsilon'\) なら \(R_\varepsilon\subseteq R_{\varepsilon'}\) と入れ子になっています。これをフィルトレーションといいます。

試す：点をドラッグして点群の形を変え、円が切れると長い \(H_1\) のバーが縮み、その点が対角線へ落ちていく様子を見てください。

\(\varepsilon\) を大きくすると、連結成分が合流し、ループが生まれてやがて埋まります。各ホモロジー類には誕生の尺度 \(b\) と消滅の尺度 \(d\) があり、フィルトレーション全体の境界行列を現れる順に1列ずつ \(\mathbb F_2\) 上で簡約して求めます。バーコードは各類を \(b\) から \(d\) までのバーとして描き、パーシステンス図はそれを対角線より上の点 \((b,d)\) として描きます。

閾値 \(\varepsilon\) でのベッチ数は、縦線と交わるバーの数、あるいは同じことですが、網掛けの象限 \(b\le\varepsilon<d\) にある図の点の数です。対角線から遠い点は点群の頑健な特徴で、近い点は雑音です。安定性定理がこれを正確にします。各データ点を高々 \(\delta\) 動かすと各2点間距離は高々 \(2\delta\) しか変わらず、図はボトルネック距離で高々 \(2\delta\) しか動きません。""",
 [('Homology','ホモロジー',r"H_1=\ker\partial_1/\operatorname{im}\partial_2"),
  ('Betti number at a scale','尺度ごとのベッチ数',r"\beta_1(R_\varepsilon)=\#\{\text{bars }[b,d):\ b\le\varepsilon<d\}")],
 r"For eight evenly spaced points on the unit circle, adjacent points join at \(\varepsilon=2\sin(\pi/8)\approx0.765\), giving an octagon with \(\beta_1=1\). The loop survives until \(\varepsilon=2\sin(3\pi/8)\approx1.848\), when the triangles through every third point fill it, so its point in the diagram is \((0.765,\,1.848)\).",
 r"単位円上に等間隔に並んだ8点では、\(\varepsilon=2\sin(\pi/8)\approx0.765\) で隣どうしが結ばれて八角形ができ、\(\beta_1=1\) です。このループは \(\varepsilon=2\sin(3\pi/8)\approx1.848\) で3つ隣の点を結ぶ三角形に埋められるまで生き残るので、図での点は \((0.765,\,1.848)\) です。",
 r"Only the two-skeleton is built. It suffices for \(H_0\) and \(H_1\), but not for higher-dimensional homology.",
 r"作るのは2次元骨格だけです。\(H_0\) と \(H_1\) には十分ですが、高次のホモロジーには不十分です。",
 'Why can a larger threshold destroy a hole?','閾値を大きくすると穴が消えるのはなぜですか？',
 r"New triangles can fill a cycle that was not a boundary before, so its class dies in \(H_1\).",r"新しい三角形が、それまで境界でなかった閉路を埋めるため、その類は \(H_1\) で消えます。",
 [p('eps',r'Distance threshold \(\varepsilon\)',r'距離の閾値 \(\varepsilon\)',.1,2.1,.05,.8)])
lab(t,'euler','3. Euler characteristic','3. オイラー標数',
 r"""The Euler characteristic \(\chi=V-E+F\) of a triangulated surface was first noticed by Euler for convex polyhedra, where it is always 2. Homology explains why it does not depend on the triangulation: it equals the alternating sum of the Betti numbers, \(\chi=\beta_0-\beta_1+\beta_2\), which are topological invariants.

Try: Choose a surface: a disk, a sphere made as the surface of a tetrahedron, an annulus, or a torus triangulated with nine vertices. Press Play to place the triangles one at a time; the right panel tracks \(V\), \(E\), \(F\) and \(\chi\), and the readout compares the two alternating sums.

The reason is rank–nullity. The number of \(k\)-simplices splits as \(\dim\ker\partial_k+\operatorname{rank}\partial_k\), and \(\beta_k=\dim\ker\partial_k-\operatorname{rank}\partial_{k+1}\); in the alternating sum the ranks cancel in pairs, leaving the Betti numbers. The identity holds at every stage of building a complex, not just for a finished surface, because it is a statement about any finite chain complex.

The Betti numbers can depend on the coefficients, as experiment 4 shows, but \(\chi\) cannot, so it is the same whether homology is computed over \(\mathbb F_2\), as here, or over \(\mathbb Q\). The disk has \(\chi=1\), the sphere 2, and the annulus and the torus 0, so \(\chi\) alone cannot tell the annulus from the torus; the Betti numbers can.""",
 r"""三角形分割した曲面のオイラー標数 \(\chi=V-E+F\) は、オイラーが凸多面体について初めて気づいたもので、凸多面体ではいつも2です。それが三角形分割によらない理由をホモロジーが説明します。\(\chi\) はベッチ数の交代和 \(\chi=\beta_0-\beta_1+\beta_2\) に等しく、ベッチ数は位相不変量だからです。

試す：曲面を選んでください。円板、四面体の表面としての球面、円環、9頂点で三角形分割したトーラスです。再生を押すと三角形を1枚ずつ置き、右の図は \(V\)、\(E\)、\(F\)、\(\chi\) を追い、読み取り欄は2つの交代和を比べます。

理由は階数・退化次数の定理です。\(k\) 単体の個数は \(\dim\ker\partial_k+\operatorname{rank}\partial_k\) に分かれ、\(\beta_k=\dim\ker\partial_k-\operatorname{rank}\partial_{k+1}\) です。交代和では階数が2つずつ打ち消し合い、ベッチ数だけが残ります。この等式は任意の有限チェイン複体についての主張なので、完成した曲面だけでなく、複体を組み立てるどの段階でも成り立ちます。

実験4で見るようにベッチ数は係数によって変わりえますが、\(\chi\) は変わりません。ここでのように \(\mathbb F_2\) 上で計算しても、\(\mathbb Q\) 上で計算しても同じです。円板は \(\chi=1\)、球面は2、円環とトーラスは0なので、\(\chi\) だけでは円環とトーラスを区別できませんが、ベッチ数なら区別できます。""",
 [r"\begin{aligned}\chi&=V-E+F\\&=\sum_k(-1)^k\dim C_k\\&=\sum_k(-1)^k\beta_k\end{aligned}"],
 r"A tetrahedron surface has \(4-6+4=2\), with \(\beta=(1,0,1)\). The \(3\times3\) torus has \(9-27+18=0\), with \(\beta=(1,2,1)\).",
 r"四面体の表面は \(4-6+4=2\) で \(\beta=(1,0,1)\) です。\(3\times3\) のトーラスは \(9-27+18=0\) で \(\beta=(1,2,1)\) です。",
 r"The sphere here is the surface of the tetrahedron, not the solid. Betti numbers are computed over the two-element field; \(\chi\) is the same over any field.",
 r"ここでの球面は四面体の表面であり、中身の詰まった立体ではありません。ベッチ数は2元体上で計算しています。\(\chi\) はどの体で計算しても同じです。",
 'Why does a disk have Euler characteristic one?','円板のオイラー標数が1なのはなぜですか？',
 r"It has one component and no homology in positive dimensions: \(\beta=(1,0,0)\).",r"連結成分が1つで、正の次元のホモロジーがないからです。\(\beta=(1,0,0)\) です。",
 [['solid','Surface','曲面',0,3,1,1,[['Disk','円板'],['Sphere','球面'],['Annulus','円環'],['Torus','トーラス']]]])
lab(t,'at-coefficients',r'4. Torsion and coefficients: the Klein bottle over \(\mathbb Z\), \(\mathbb Q\) and \(\mathbb F_2\)',r'4. ねじれと係数：\(\mathbb Z\)・\(\mathbb Q\)・\(\mathbb F_2\) 上のクラインの壺',
 r"""Homology with integer coefficients can contain torsion, elements of finite order. The Klein bottle is the square with one pair of sides glued straight across and the other pair glued with a flip. Call the sides \(a\) (glued straight) and \(b\) (glued with the flip).

Try: Choose a surface, a coefficient ring and a chain to highlight.

Its homology is \(H_0=\mathbb Z\), \(H_1=\mathbb Z\oplus\mathbb Z/2\) and \(H_2=0\): the loop \(b\) is not a boundary, but twice it is, because the boundary of the whole square, with every triangle oriented the same way, runs along \(a\) once in each direction but along \(b\) twice in the same direction, so it equals \(2b\).

The coefficients decide what can be seen. Over \(\mathbb Q\) one may halve, \(b=\partial(\tfrac12\,\text{square})\) is a boundary, the torsion vanishes and \(\beta=(1,1,0)\). Over \(\mathbb F_2\), \(2b=0\), so the whole square is a cycle and \(\beta=(1,2,1)\), the same as the torus. The universal coefficient theorem makes this exact: each summand \(\mathbb Z/m\) with \(m\) even in \(H_k(\mathbb Z)\) adds one to both \(\beta_k\) and \(\beta_{k+1}\) over \(\mathbb F_2\).

Each surface is triangulated as a \(4\times4\) grid on the square and drawn in space: the torus round, the Klein bottle as the figure-eight immersion, and the projective plane as Steiner's Roman surface. The last two pass through themselves, as every closed one-sided surface in three dimensions must. The readout gives the homology computed from the integer boundary matrices by the Smith normal form, and says whether the highlighted cycle is a boundary over the chosen ring.""",
 r"""整数係数のホモロジーは、有限位数の元であるねじれを含むことがあります。クラインの壺は、正方形の向かい合う辺の一方の組をそのまま、もう一方の組を裏返して貼り合わせたものです。そのまま貼る辺を \(a\)、裏返して貼る辺を \(b\) とします。

試す：曲面、係数環、強調するチェインを選んでください。

ホモロジーは \(H_0=\mathbb Z\)、\(H_1=\mathbb Z\oplus\mathbb Z/2\)、\(H_2=0\) です。ループ \(b\) は境界ではありませんが、その2倍は境界です。すべての三角形を同じ向きにそろえた正方形全体の境界は、\(a\) を両方向に1回ずつ、\(b\) を同じ向きに2回たどるので \(2b\) に等しいからです。

何が見えるかは係数で決まります。\(\mathbb Q\) 上では2で割れるので \(b=\partial(\tfrac12\,\text{正方形})\) は境界になり、ねじれは消えて \(\beta=(1,1,0)\) です。\(\mathbb F_2\) 上では \(2b=0\) なので正方形全体がサイクルになり、\(\beta=(1,2,1)\) とトーラスと同じになります。普遍係数定理がこれを正確にします。\(H_k(\mathbb Z)\) の \(m\) が偶数の直和成分 \(\mathbb Z/m\) は、それぞれ \(\mathbb F_2\) 上の \(\beta_k\) と \(\beta_{k+1}\) を1ずつ増やします。

どの曲面も正方形上の \(4\times4\) の格子で三角形分割し、空間に描いています。トーラスは丸く、クラインの壺は8の字のはめ込みとして、射影平面はシュタイナーのローマ曲面として描いています。後の2つは自分自身を貫きます。3次元の閉じた片側曲面はすべてそうならざるをえません。読み取り欄には整数の境界行列からスミス標準形で計算したホモロジーと、強調したサイクルが選んだ係数環で境界かどうかを示します。""",
 [('Homology of the Klein bottle','クラインの壺のホモロジー',r"H_1(K;\mathbb Z)\cong\mathbb Z\oplus\mathbb Z/2"),
  ('Change of coefficients','係数の変更',r"\beta_k(\mathbb F_2)=\beta_k(\mathbb Q)+t_k+t_{k-1}")],
 r"For the projective plane, \(H_1(\mathbb Z)=\mathbb Z/2\) and \(H_2(\mathbb Z)=0\), so \(t_1=1\) and \(\beta(\mathbb Q)=(1,0,0)\). Over \(\mathbb F_2\), \(\beta_1=0+1+0=1\) and \(\beta_2=0+0+1=1\), so \(\beta(\mathbb F_2)=(1,1,1)\), and both alternating sums give \(\chi=1\). Here \(t_k\) counts the summands \(\mathbb Z/m\), \(m\) even, of \(H_k(\mathbb Z)\).",
 r"射影平面では \(H_1(\mathbb Z)=\mathbb Z/2\)、\(H_2(\mathbb Z)=0\) なので \(t_1=1\)、\(\beta(\mathbb Q)=(1,0,0)\) です。\(\mathbb F_2\) 上では \(\beta_1=0+1+0=1\)、\(\beta_2=0+0+1=1\) なので \(\beta(\mathbb F_2)=(1,1,1)\) で、どちらの交代和も \(\chi=1\) です。ここで \(t_k\) は \(H_k(\mathbb Z)\) の \(m\) が偶数の直和成分 \(\mathbb Z/m\) の個数です。",
 r"The Euler characteristic cannot see torsion: \(\chi\) is the same over every field, so the Klein bottle and the torus, both with \(\chi=0\), are told apart only by \(H_1\) over \(\mathbb Z\) or \(\mathbb Q\).",
 r"オイラー標数はねじれを見ることができません。\(\chi\) はどの体でも同じなので、どちらも \(\chi=0\) のクラインの壺とトーラスは、\(\mathbb Z\) か \(\mathbb Q\) 上の \(H_1\) でしか区別できません。",
 r"Why is the Klein bottle's loop \(b\) a boundary over \(\mathbb Q\) but not over \(\mathbb Z\)?",r"クラインの壺のループ \(b\) が \(\mathbb Q\) 上では境界なのに \(\mathbb Z\) 上では境界でないのはなぜですか？",
 r"Because \(2b=\partial(\text{square})\): over \(\mathbb Q\) one may divide by 2, so \(b=\partial(\tfrac12\,\text{square})\), but no integer 2-chain has boundary \(b\).",r"\(2b=\partial(\text{正方形})\) だからです。\(\mathbb Q\) 上では2で割れるので \(b=\partial(\tfrac12\,\text{正方形})\) ですが、境界が \(b\) になる整数の2チェインはありません。",
 [['surf','Surface','曲面',0,2,1,1,[['Torus','トーラス'],['Klein bottle','クラインの壺'],['Projective plane','射影平面']]],['ring','Coefficients','係数',0,2,1,0,[['Integers','整数'],['Rationals','有理数'],['Two-element field','2元体']]],['cyc','Highlighted chain','強調するチェイン',0,2,1,1,[['Side a','辺 a'],['Side b','辺 b'],['Whole square','正方形全体']]]])
lab(t,'at-borsuk','5. Borsuk–Ulam: antipodal points with the same weather','5. ボルスク・ウラムの定理：天気の同じ対蹠点',
 r"""The Borsuk–Ulam theorem says that every continuous map \(f:S^2\to\mathbb R^2\) sends some pair of antipodal points to the same value: at any moment there are two opposite points on the Earth with the same temperature and the same pressure.

Try: Drag the probe point and compare \(f(x)\) with \(f(-x)\) in the readout; change the weather and the curves and crossings move, but a crossing always survives.

The proof is algebraic topology. Suppose \(f(x)\ne f(-x)\) everywhere. Then \(g(x)=f(x)-f(-x)\) never vanishes and is odd, \(g(-x)=-g(x)\), so \(x\mapsto g(x)/|g(x)|\) is an odd map from the sphere to the circle. On the equator it is an odd map of the circle to itself, and an odd circle map has odd degree, so it cannot be deformed to a constant; but it extends over the upper hemisphere, a disk, so it can be. The contradiction shows that \(g\) has a zero.

The sphere here carries a smooth weather \(f=(f_1,f_2)\) built from polynomials in the coordinates, with the temperature \(f_1\) shown in color. The blue curve is where \(g_1=0\), that is \(f_1(x)=f_1(-x)\), and the orange curve is where \(g_2=0\); both curves are symmetric under the antipodal map. They cross at the Borsuk–Ulam points, which come in antipodal pairs, shown in gold and joined through the center. Generically the number of pairs is odd. The panel on the right shows the same curves on a longitude–latitude map.""",
 r"""ボルスク・ウラムの定理によれば、連続写像 \(f:S^2\to\mathbb R^2\) はどれも、ある対蹠点の組を同じ値に送ります。つまりどの瞬間にも、地球上には気温も気圧も等しい正反対の2地点があります。

試す：探針の点をドラッグして、読み取り欄で \(f(x)\) と \(f(-x)\) を比べてください。天気を変えると曲線も交点も動きますが、交点は必ず残ります。

証明は代数的位相幾何です。どこでも \(f(x)\ne f(-x)\) だと仮定します。すると \(g(x)=f(x)-f(-x)\) は決して0にならず、\(g(-x)=-g(x)\) と奇関数なので、\(x\mapsto g(x)/|g(x)|\) は球面から円周への奇写像になります。赤道上ではこれは円周からそれ自身への奇写像で、円周の奇写像の写像度は奇数なので、定数写像に変形できません。ところがこれは上半球、つまり円板の上に拡張されるので、変形できるはずです。この矛盾から \(g\) は零点をもちます。

ここでの球面には座標の多項式から作った滑らかな天気 \(f=(f_1,f_2)\) があり、気温 \(f_1\) を色で示しています。青い曲線は \(g_1=0\)、つまり \(f_1(x)=f_1(-x)\) となる所、橙の曲線は \(g_2=0\) となる所で、どちらの曲線も対蹠写像で対称です。2つの曲線はボルスク・ウラム点で交わります。この点は対蹠点の組で現れ、金色で示して中心を通る線で結んでいます。一般には組の数は奇数です。右の図は同じ曲線を経度・緯度の地図に描いたものです。""",
 [r"\begin{aligned}&f:S^2\to\mathbb R^2\ \text{continuous}\\&\quad\Longrightarrow\ \exists\,x\in S^2:\ f(x)=f(-x)\end{aligned}"],
 r"On the circle the statement is one-dimensional. For \(f(\theta)=\cos\theta+\tfrac12\sin2\theta\), \(g(\theta)=f(\theta)-f(\theta+\pi)=2\cos\theta\), because the term \(\tfrac12\sin2\theta\) takes the same value at antipodal points. So \(g\) vanishes at \(\theta=\pm\tfrac\pi2\), and the antipodal points \((0,\pm1)\) carry the same value \(f=0\).",
 r"円周の上では主張は1次元になります。\(f(\theta)=\cos\theta+\tfrac12\sin2\theta\) では、項 \(\tfrac12\sin2\theta\) が対蹠点で同じ値をとるので \(g(\theta)=f(\theta)-f(\theta+\pi)=2\cos\theta\) です。よって \(g\) は \(\theta=\pm\tfrac\pi2\) で0になり、対蹠点 \((0,\pm1)\) は同じ値 \(f=0\) をとります。",
 r"The theorem needs continuity, and two functions is the most it can handle on \(S^2\): the three coordinates \(x\mapsto x\in\mathbb R^3\) agree at no antipodal pair.",
 r"定理には連続性が必要で、\(S^2\) 上で扱えるのは関数2つまでです。3つの座標関数 \(x\mapsto x\in\mathbb R^3\) は、どの対蹠点の組でも一致しません。",
 r'Why do the zeros of \(g(x)=f(x)-f(-x)\) come in antipodal pairs?',r'\(g(x)=f(x)-f(-x)\) の零点が対蹠点の組で現れるのはなぜですか？',
 r"Because \(g\) is odd: \(g(-x)=-g(x)\), so \(g(x)=0\) implies \(g(-x)=0\).",r"\(g\) が奇関数だからです。\(g(-x)=-g(x)\) なので、\(g(x)=0\) なら \(g(-x)=0\) です。",
 [p('seed','Weather pattern','天気の型',1,8,1,3),p('lon','Probe longitude (°)','探針の経度（°）',-180,180,1,30),p('lat','Probe latitude (°)','探針の緯度（°）',-90,90,1,20)])
lab(t,'at-sperner','6. Brouwer and Sperner: finding a fixed point','6. ブラウワーとシュペルナー：不動点を見つける',
 r"""Brouwer's fixed-point theorem says that every continuous map of a closed disk, or a triangle, to itself fixes some point. Homology proves it in a line. If \(f(x)\ne x\) everywhere, the ray from \(f(x)\) through \(x\) meets the boundary at a point \(r(x)\), and \(r\) is a retraction of the disk onto its boundary circle. Then the identity of \(H_1(S^1)=\mathbb Z\) would factor through \(H_1(D^2)=0\), which is impossible.

Try: Increase the subdivision and watch the gold triangles close in on the fixed point.

Sperner's lemma is the combinatorial shadow of that argument, and it actually finds the fixed point. Subdivide the triangle and give each vertex \(v\) a label \(i\in\{1,2,3\}\) for which the barycentric coordinate drops, \(f(v)_i<v_i\), taking the smallest such \(i\). On the side opposite corner \(i\) the coordinate \(v_i\) is 0, so the label \(i\) never appears there: this is a Sperner labeling.

The lemma says that the number of small triangles carrying all three labels is odd, hence at least one, by a parity count of the edges labeled \(\{1,2\}\) that is a discrete version of the degree argument. As the mesh is refined, the fully labeled triangles shrink onto fixed points of \(f\).

Here \(f\) is the map below in barycentric coordinates: it permutes the corners cyclically by \(P\), pulls toward the point \(q\), which you can drag, and sharpens with the exponent \(\gamma\). The colors are the labels, the gold triangles are fully labeled, and the arrows show the displacement \(f(x)-x\).""",
 r"""ブラウワーの不動点定理によれば、閉円板や三角形からそれ自身への連続写像はどれも、ある点を動かしません。ホモロジーなら1行で証明できます。どこでも \(f(x)\ne x\) なら、\(f(x)\) から \(x\) を通る半直線は境界と点 \(r(x)\) で交わり、\(r\) は円板からその境界の円周へのレトラクションになります。すると \(H_1(S^1)=\mathbb Z\) の恒等写像が \(H_1(D^2)=0\) を経由することになり、不可能です。

試す：細分を増やして、金色の三角形が不動点に迫っていく様子を見てください。

シュペルナーの補題はこの議論の組合せ的な影で、実際に不動点を見つけてくれます。三角形を細分し、各頂点 \(v\) に、重心座標が減る添字 \(i\in\{1,2,3\}\)、つまり \(f(v)_i<v_i\) となる \(i\) のうち最小のものをラベルとして付けます。頂点 \(i\) の向かいの辺では座標 \(v_i\) が0なので、ラベル \(i\) はそこに現れません。これがシュペルナーのラベル付けです。

補題によれば、3つのラベルすべてをもつ小三角形の数は奇数で、したがって少なくとも1つあります。証明はラベル \(\{1,2\}\) の辺の偶奇を数えるもので、写像度の議論の離散版です。細分を細かくすると、全ラベル三角形は \(f\) の不動点へ縮んでいきます。

ここでの \(f\) は重心座標での下の写像です。\(P\) で頂点を巡回的に入れ替え、ドラッグできる点 \(q\) へ引き寄せ、指数 \(\gamma\) で鋭くします。色がラベル、金色の三角形が全ラベル三角形、矢印が変位 \(f(x)-x\) です。""",
 [('Map of the triangle','三角形の写像',r"\begin{aligned}f(\lambda)&=\frac{\mu^{\gamma}}{\sum_j\mu_j^{\gamma}}\\\mu&=(1-s)P\lambda+s\,q\end{aligned}"),
  ("Sperner's lemma",'シュペルナーの補題',r"\#\{\text{fully labeled triangles}\}\ \text{is odd}")],
 r"Subdivide each side into \(n=2\) parts and label by the rule above. Corner \(i\) has \(v_i=1\) and the other coordinates 0, so unless \(f\) fixes it, its label is \(i\): the corners get 1, 2 and 3. Of the four small triangles an odd number, one or three, are then fully labeled.",
 r"各辺を \(n=2\) 等分し、上の規則でラベルを付けます。頂点 \(i\) は \(v_i=1\) でほかの座標が0なので、\(f\) がそれを固定しない限りラベルは \(i\) です。つまり頂点のラベルは1、2、3です。すると4つの小三角形のうち奇数個、つまり1個か3個が全ラベル三角形になります。",
 r"Sperner's lemma locates approximate fixed points: a fully labeled triangle is a place where \(f\) moves points little, because \(f\) is uniformly continuous. For a map with several fixed points, different subdivisions may find different ones.",
 r"シュペルナーの補題が見つけるのは近似的な不動点です。\(f\) は一様連続なので、全ラベル三角形は \(f\) が点をあまり動かさない場所です。不動点が複数ある写像では、細分によって異なる不動点が見つかることがあります。",
 r'Why can the label 3 never appear on the side joining corners 1 and 2?',r'頂点1と2を結ぶ辺にラベル3が現れないのはなぜですか？',
 r"On that side \(v_3=0\), and \(f(v)_3\ge0\), so \(f(v)_3<v_3\) is impossible.",r"その辺では \(v_3=0\) で、\(f(v)_3\ge0\) なので、\(f(v)_3<v_3\) にはなりえないからです。",
 [p('n',r'Subdivision \(n\)',r'細分 \(n\)',2,30,1,8),p('s',r'Pull \(s\) toward \(q\)',r'\(q\) への引き寄せ \(s\)',.05,1,.05,.4),p('gamma',r'Exponent \(\gamma\)',r'指数 \(\gamma\)',.5,3,.1,1.5),p('qx',r'Point \(q\), horizontal',r'点 \(q\) の横位置',0,1,.01,.3),p('qy',r'Point \(q\), vertical',r'点 \(q\) の縦位置',0,.86,.01,.25)])
t=topic('numerical-analysis','Numerical analysis: when computation misleads','数値解析：計算が誤解を招くとき',r"""Numerical analysis designs algorithms that compute with real numbers on machines that store only finitely many of them, and proves how far the answers can be trusted. Every number is rounded to a floating-point value \(\operatorname{fl}(x)=x(1+\delta)\) with \(|\delta|\le u\), where the unit roundoff \(u=2^{-53}\approx1.1\times10^{-16}\) in double precision.

Rounding is harmless until it is amplified: subtracting nearly equal numbers cancels their leading digits and leaves the rounding noise, and an ill-conditioned problem magnifies tiny input errors. A good algorithm is backward stable: its computed answer is the exact answer for slightly perturbed data, so its error is no worse than the conditioning of the problem forces.

Approximation brings a second kind of error, from replacing the continuous by the discrete. Interpolating a function at badly placed nodes can diverge, as Runge's example shows, while Chebyshev nodes converge. Equations are solved by iteration: bisection halves an interval, Newton's method squares the error near a simple root, and the secant method gets order \(1.618\) without derivatives. Integrals are approximated by weighted sums, and Gaussian quadrature chooses the nodes so that \(n\) of them integrate every polynomial of degree \(2n-1\) exactly. Differential equations are stepped forward in time, and the step size must respect stability as well as accuracy, especially for stiff problems.

The experiments step a decaying ODE with three methods, watch cancellation destroy digits, interpolate Runge's function, round numbers in a toy floating-point format, race three root finders, and compare Gaussian quadrature with the trapezoid rule.""",r"""数値解析は、有限個の数しか保存できない機械で実数を計算するアルゴリズムを設計し、その答えがどこまで信頼できるかを証明する分野です。どの数も浮動小数点数 \(\operatorname{fl}(x)=x(1+\delta)\)（\(|\delta|\le u\)）に丸められ、倍精度では単位丸め誤差は \(u=2^{-53}\approx1.1\times10^{-16}\) です。

丸めは増幅されない限り無害です。ほぼ等しい数の引き算は先頭の桁を打ち消して丸めの雑音を残し、悪条件の問題は入力のわずかな誤差を拡大します。よいアルゴリズムは後退安定です。計算した答えがわずかに摂動したデータに対する正確な答えになっているので、誤差は問題の条件数が強いる以上には悪くなりません。

近似からはもう1種類の誤差、つまり連続を離散で置き換える誤差が生じます。ルンゲの例が示すように、節点の置き方が悪いと関数の補間は発散しますが、チェビシェフ点では収束します。方程式は反復で解きます。二分法は区間を半分にし、ニュートン法は単根の近くで誤差を2乗し、セカント法は導関数なしで次数 \(1.618\) を得ます。積分は重み付きの和で近似し、ガウス求積は \(n\) 個の節点で \(2n-1\) 次までのすべての多項式を正確に積分するように節点を選びます。微分方程式は時間方向に進めて解き、刻み幅は精度だけでなく安定性も満たさなければなりません。硬い問題では特にそうです。

実験では、減衰する常微分方程式を3つの方法で進め、桁落ちが桁を壊す様子を見て、ルンゲ関数を補間し、小さな浮動小数点形式で数を丸め、3つの求根法を競わせ、ガウス求積を台形則と比べます。""",'applications','Calculus and basic differential equations','微積分と初歩的な微分方程式','Jiří Lebl · Notes on Diffy Qs, Numerical Methods','https://www.jirka.org/diffyqs/html/numer_section.html')
lab(t,'ode','1. Accuracy, stability and stiffness','1. 精度、安定性、硬さ',
 r"""A one-step method advances the solution of \(y'=f(t,y)\) by a step \(h\). On the test equation \(y'=\lambda y\) with \(\lambda=-5\), whose exact solution \(e^{-5t}\) decays, every such method multiplies the numerical solution by a fixed factor \(R(z)\), \(z=\lambda h\), at each step. Explicit Euler, \(y_{n+1}=y_n+hf(t_n,y_n)\), has \(R(z)=1+z\); the classical fourth-order Runge–Kutta method has the degree-4 Taylor polynomial of \(e^z\); implicit Euler, \(y_{n+1}=y_n+hf(t_{n+1},y_{n+1})\), has \(R(z)=1/(1-z)\).

Try: Drag \(h\) until a factor leaves the band \(|R|<1\).

The method is accurate when \(R(z)\) is close to \(e^z\), which needs \(|z|\) small, and it is stable when \(|R(z)|\le1\), so that errors do not grow. For explicit methods stability fails once \(h\) is too large, however smooth the solution: Euler needs \(h<2/5\), and RK4 needs \(h\lesssim2.785/5\).

An equation is stiff when it contains a decay rate much faster than the behavior we want to follow, as in chemical kinetics or a heat equation on a fine grid. Then stability, not accuracy, sets the step of an explicit method, and implicit methods, stable for every \(h\), win.""",
 r"""1段法は \(y'=f(t,y)\) の解を刻み幅 \(h\) だけ進めます。厳密解 \(e^{-5t}\) が減衰するテスト方程式 \(y'=\lambda y\)（\(\lambda=-5\)）では、どの方法も各ステップで数値解に一定の倍率 \(R(z)\)（\(z=\lambda h\)）を掛けます。陽的オイラー法 \(y_{n+1}=y_n+hf(t_n,y_n)\) は \(R(z)=1+z\)、古典的な4次ルンゲ・クッタ法は \(e^z\) の4次テイラー多項式、陰的オイラー法 \(y_{n+1}=y_n+hf(t_{n+1},y_{n+1})\) は \(R(z)=1/(1-z)\) です。

試す：\(h\) をドラッグして、倍率が帯 \(|R|<1\) から出る点を探してください。

\(R(z)\) が \(e^z\) に近ければ方法は正確で、それには \(|z|\) が小さい必要があります。また \(|R(z)|\le1\) なら誤差が増えないので安定です。陽解法では、解がどれほど滑らかでも \(h\) が大きすぎると安定性が失われます。オイラー法には \(h<2/5\)、RK4 には \(h\lesssim2.785/5\) が必要です。

追いたい振る舞いよりずっと速い減衰率を含む方程式を硬いといいます。化学反応速度論や細かい格子上の熱方程式がその例です。そのとき陽解法の刻み幅を決めるのは精度ではなく安定性で、どの \(h\) でも安定な陰解法が有利になります。""",
 [('Test equation','テスト方程式',r"y'=-5y,\ y(0)=1"),
  ('One step','一ステップ',r"y_{n+1}=R(-5h)\,y_n"),
  ('Growth factors','増幅率',r"\begin{aligned}R_{\rm Euler}(z)&=1+z\\\ R_{\rm RK4}(z)&=\sum_{k=0}^{4}\frac{z^k}{k!}\\\ R_{\rm implicit}(z)&=\frac1{1-z}\end{aligned}")],
 r"At \(h=0.5\), \(z=-2.5\): Euler multiplies each step by \(1-2.5=-1.5\), so after four steps the solution is \((-1.5)^4\approx5.06\) instead of \(e^{-10}\approx4.5\times10^{-5}\). RK4 gives \(R(-2.5)\approx0.65\), stable but far from \(e^{-2.5}\approx0.082\), and implicit Euler gives \(1/3.5\approx0.29\).",
 r"\(h=0.5\) では \(z=-2.5\) で、オイラー法は各ステップで \(1-2.5=-1.5\) 倍するので、4ステップ後の解は \(e^{-10}\approx4.5\times10^{-5}\) ではなく \((-1.5)^4\approx5.06\) になります。RK4 は \(R(-2.5)\approx0.65\) で安定ですが \(e^{-2.5}\approx0.082\) からは遠く、陰的オイラー法は \(1/3.5\approx0.29\) です。",
 r"Higher order does not guarantee stability for every step size: RK4 is explicit and fails beyond \(h\approx0.557\). Implicit Euler decays for every \(h\), but stability is not accuracy.",
 r"高次の方法でも任意の刻み幅で安定とは限りません。RK4 は陽解法で、\(h\approx0.557\) を超えると破綻します。陰的オイラー法はどの \(h\) でも減衰しますが、安定であることは正確であることとは違います。",
 r"What is Euler's strict stability interval for this equation?",r'この方程式でオイラー法が厳密に安定となる刻み幅の区間は何ですか？',
 r"\(|1-5h|<1\) means \(0<h<0.4\); for \(0.2<h<0.4\) the factor is negative, so the numerical solution decays while changing sign at every step.",r"\(|1-5h|<1\) より \(0<h<0.4\) です。\(0.2<h<0.4\) では倍率が負なので、数値解は毎ステップ符号を変えながら減衰します。",
 [p('h',r'Step size \(h\)',r'刻み幅 \(h\)',.025,.6,.025,.1)])
lab(t,'cancellation','2. Subtracting almost equal numbers','2. 近い数を引くとき',
 r"""Rounding errors are tiny, about \(10^{-16}\) relative in double precision, but subtraction can make them dominant. If \(a\) and \(b\) agree in their first \(k\) digits, then \(a-b\) is computed exactly from the stored values, yet those stored values each carry a rounding error, and after the shared digits cancel, the error is all that is left in the last \(k\) places. This is catastrophic cancellation, and it is a property of the formula, not of the arithmetic.

Try: Drag \(e\) toward \(16\), where \(1+x\) rounds to exactly \(1\) and every digit is lost.

Here the function \(\frac{\sqrt{1+x}-1}{x}\) tends to \(\tfrac12\) as \(x\to0\). Evaluated directly, \(\sqrt{1+x}\) and \(1\) agree in about \(e+1\) leading digits when \(x=10^{-e}\), so the numerator keeps only about \(16-e\) correct ones, and the relative error grows like \(\varepsilon/x\). Multiplying top and bottom by \(\sqrt{1+x}+1\) gives the algebraically equal \(\frac1{\sqrt{1+x}+1}\), which involves no subtraction and is accurate to full precision for every \(x\). The digit table shows which digits of the direct numerator survive.""",
 r"""丸め誤差はごく小さく、倍精度では相対的に約 \(10^{-16}\) ですが、引き算はそれを支配的にすることがあります。\(a\) と \(b\) の先頭 \(k\) 桁が一致していると、\(a-b\) は保存された値から正確に計算されますが、保存された値はそれぞれ丸め誤差をもっており、共通の桁が打ち消し合った後の末尾 \(k\) 桁には誤差しか残りません。これが壊滅的な桁落ちで、算術ではなく式の性質です。

試す：\(e\) を \(16\) に向けてドラッグしてください。そこでは \(1+x\) がちょうど \(1\) に丸められ、すべての桁が失われます。

ここで関数 \(\frac{\sqrt{1+x}-1}{x}\) は \(x\to0\) で \(\tfrac12\) に近づきます。直接計算すると、\(x=10^{-e}\) のとき \(\sqrt{1+x}\) と \(1\) は先頭の約 \(e+1\) 桁が一致するので、分子に残る正しい桁は約 \(16-e\) 桁で、相対誤差は \(\varepsilon/x\) のように増えます。分子と分母に \(\sqrt{1+x}+1\) を掛けると、代数的に等しい \(\frac1{\sqrt{1+x}+1}\) が得られます。これは引き算を含まず、どの \(x\) でも完全な精度で正確です。桁の表は、直接計算の分子のどの桁が残るかを示します。""",
 [('Two equal forms','等しい二つの式',r"\frac{\sqrt{1+x}-1}{x}=\frac1{\sqrt{1+x}+1}\longrightarrow\frac12"),
  ('Loss of accuracy','精度の損失',r"\text{relative error of the direct form}\approx\frac{\varepsilon}{x}")],
 r"At \(x=10^{-8}\), \(\sqrt{1+x}=1.000000005\) to nine places, so the numerator is about \(5\times10^{-9}\) but inherits an absolute error of about \(10^{-16}\): relative error \(\approx2\times10^{-8}\), only eight good digits. At \(x=10^{-16}\), binary64 rounds \(1+x\) to \(1\), the numerator becomes \(0\), and the direct value is \(0\) instead of \(0.5\).",
 r"\(x=10^{-8}\) では \(\sqrt{1+x}=1.000000005\)（小数第9位まで）なので、分子は約 \(5\times10^{-9}\) ですが、約 \(10^{-16}\) の絶対誤差を引き継ぎます。相対誤差は \(\approx2\times10^{-8}\) で、正しい桁は8桁だけです。\(x=10^{-16}\) では倍精度で \(1+x\) が \(1\) に丸められ、分子は \(0\) になり、直接計算の値は \(0.5\) ではなく \(0\) になります。",
 r"The plotted error uses the stable equivalent as a reference; it is not an arbitrary-precision certificate. The same cure appears in the quadratic formula, where \(-b+\sqrt{b^2-4ac}\) cancels when \(b^2\gg4ac\).",
 r"誤差は安定な等価式を基準にしています。任意精度計算による保証ではありません。同じ対処法は2次方程式の解の公式にも現れ、\(b^2\gg4ac\) のとき \(-b+\sqrt{b^2-4ac}\) が桁落ちします。",
 r'Does making \(x\) smaller always improve a numerical derivative or limit?',r'\(x\) を小さくすれば、数値微分や極限は常によくなりますか？',
 r"No. Shrinking \(x\) reduces the approximation error but raises the cancellation error \(\approx\varepsilon/x\); the total is smallest at an intermediate \(x\), unless the formula is rewritten to avoid the subtraction.",r"いいえ。\(x\) を小さくすると近似誤差は減りますが、桁落ちの誤差 \(\approx\varepsilon/x\) は増えます。引き算を避けるように式を書き直さない限り、全体の誤差は中間の \(x\) で最小になります。",
 [p('exponent',r'Decimal exponent \(e\), \(x=10^{-e}\)',r'指数 \(e\)（\(x=10^{-e}\)）',1,17,1,12)])
lab(t,'interpolation','3. Where you sample matters','3. 標本点の置き方が重要',
 r"""Through \(n+1\) points with distinct \(x\)-values passes exactly one polynomial of degree at most \(n\), the interpolant. It is tempting to think that more equally spaced points always give a better fit, but Runge found in 1901 that for \(f(x)=\frac1{1+25x^2}\) on \([-1,1]\) the equally spaced interpolants oscillate ever more wildly near the ends, and the maximum error grows without bound.

Try: Compare the two node families; the other family's interpolant is drawn dashed, and the right panel tracks the maximum error as the degree grows.

The error formula explains why: \(f(x)-p(x)=\frac{f^{(n+1)}(\xi)}{(n+1)!}\prod_j(x-x_j)\), and for equally spaced nodes the node polynomial \(\prod_j(x-x_j)\) is far larger near the ends than in the middle, while the derivatives of this \(f\) grow factorially because of its complex poles at \(\pm i/5\). Chebyshev–Lobatto nodes \(x_j=\cos(j\pi/n)\) cluster near the ends just enough to make the node polynomial level, and then the error falls geometrically, like \(\rho^{-n}\) with \(\rho=(1+\sqrt{26})/5\approx1.22\) here. The interpolants are evaluated stably with the barycentric formula.""",
 r"""\(x\) 座標が相異なる \(n+1\) 個の点を通る \(n\) 次以下の多項式はちょうど1つあり、これを補間多項式といいます。等間隔の点を増やせば常によく近似できると考えたくなりますが、ルンゲは1901年に、\([-1,1]\) 上の \(f(x)=\frac1{1+25x^2}\) では等間隔の補間が端点付近でどんどん激しく振動し、最大誤差が限りなく増大することを見つけました。

試す：2つの節点の族を比べてください。もう一方の族による補間は破線で描かれ、右の図は次数を上げたときの最大誤差を追います。

誤差の公式 \(f(x)-p(x)=\frac{f^{(n+1)}(\xi)}{(n+1)!}\prod_j(x-x_j)\) がその理由を説明します。等間隔点では節点多項式 \(\prod_j(x-x_j)\) が中央より端点付近ではるかに大きく、一方この \(f\) の導関数は \(\pm i/5\) にある複素数の極のために階乗的に増大します。チェビシェフ・ロバット点 \(x_j=\cos(j\pi/n)\) は端点付近にちょうど節点多項式を平らにする程度に集まり、そのとき誤差は幾何級数的に減少します。ここでは \(\rho=(1+\sqrt{26})/5\approx1.22\) として \(\rho^{-n}\) のように減ります。補間多項式は重心公式で安定に評価しています。""",
 [("Runge's function",'ルンゲの関数',r"f(x)=\frac1{1+25x^2}"),
  ('Chebyshev nodes','チェビシェフ点',r"x_j^{\rm Cheb}=\cos\frac{j\pi}{n}"),
  ('Interpolation error','補間の誤差',r"f(x)-p(x)=\frac{f^{(n+1)}(\xi)}{(n+1)!}\prod_{j=0}^{n}(x-x_j)")],
 r"For degree \(10\), equally spaced interpolation overshoots to about \(1.96\) near \(x=\pm0.94\), where \(f\approx0.04\): a maximum error near \(1.92\). At degree \(20\) it reaches about \(60\). With Chebyshev nodes the maximum error is about \(0.13\) at degree \(10\) and \(0.018\) at degree \(20\).",
 r"10次の等間隔補間は、\(f\approx0.04\) である \(x=\pm0.94\) 付近で約 \(1.96\) まで行き過ぎ、最大誤差は約 \(1.92\) になります。20次では約 \(60\) に達します。チェビシェフ点では最大誤差は10次で約 \(0.13\)、20次で約 \(0.018\) です。",
 r"The displayed maximum error is sampled, not a rigorous supremum bound. More nodes alone need not improve interpolation; where the nodes sit matters as much as how many there are.",
 r"表示する最大誤差は標本上の値で、厳密な上限ではありません。点を増やすだけで補間がよくなるとは限らず、点の個数と同じくらい点の置き方が重要です。",
 'Why can a perfect fit at all nodes still be a bad approximation?','すべての節点で完全に一致しても、悪い近似になり得るのはなぜですか？',
 r"Matching at the nodes says nothing about the gaps between them; the error there is the node polynomial times a derivative term, and for equally spaced nodes the node polynomial is huge near the ends.",r"節点での一致は、節点の間については何も保証しません。そこでの誤差は節点多項式と導関数の項の積で、等間隔点では節点多項式が端点付近で非常に大きくなります。",
 [p('n','Polynomial degree','多項式の次数',2,20,1,10),['cheb','Nodes','節点',0,1,1,0,[['Equally spaced','等間隔'],['Chebyshev','チェビシェフ']]]])
lab(t,'na-float','4. Floating point and backward error','4. 浮動小数点数と後退誤差',
 r"""A binary floating-point number is \(\pm m\cdot2^e\) with an integer significand of \(p\) bits, \(2^{p-1}\le m<2^p\). Between consecutive powers of two the representable numbers are evenly spaced, \(2^{p-1}\) of them per binade, and the spacing doubles at each power of two, so the gaps grow with the numbers while their relative size stays the same.

Try: Change \(p\) and drag \(x\).

Rounding to the nearest one (ties to the even significand) gives the standard model \(\operatorname{fl}(x)=x(1+\delta)\) with \(|\delta|\le u=2^{-p}\), the unit roundoff, and IEEE arithmetic guarantees the same for every single operation: \(\operatorname{fl}(a\circ b)=(a\circ b)(1+\delta)\). Double precision has \(p=53\) and \(u\approx1.1\times10^{-16}\).

This model leads to backward error analysis, due to Wilkinson. Instead of asking how wrong the computed answer is, ask for which nearby data it is exactly right. The computed sum \(\operatorname{fl}(a+b)\) is the exact sum of \(a(1+\delta)\) and \(b(1+\delta)\), a relative change of the data no larger than \(u\). An algorithm whose backward error is always of order \(u\) is backward stable, and its forward error is then at most about the condition number times \(u\).""",
 r"""2進浮動小数点数とは、\(p\) ビットの整数の仮数 \(2^{p-1}\le m<2^p\) を使った \(\pm m\cdot2^e\) です。隣り合う2のべきの間では表せる数が等間隔に \(2^{p-1}\) 個並び、2のべきを越えるたびに間隔が倍になります。数が大きくなるほど間隔は広がりますが、相対的な大きさは同じです。

試す：\(p\) を変え、\(x\) をドラッグしてください。

最も近い数に丸める（同点は仮数が偶数の方へ）と、標準モデル \(\operatorname{fl}(x)=x(1+\delta)\)、\(|\delta|\le u=2^{-p}\) が得られます。\(u\) を単位丸め誤差といいます。IEEE 演算は、1回ごとの演算について同じことを保証します：\(\operatorname{fl}(a\circ b)=(a\circ b)(1+\delta)\)。倍精度では \(p=53\)、\(u\approx1.1\times10^{-16}\) です。

このモデルからウィルキンソンの後退誤差解析が生まれました。計算した答えがどれだけ間違っているかを問う代わりに、どの近くのデータに対してならそれが正確な答えになるかを問います。計算した和 \(\operatorname{fl}(a+b)\) は \(a(1+\delta)\) と \(b(1+\delta)\) の正確な和で、データの相対的な変化は \(u\) 以下です。後退誤差が常に \(u\) 程度のアルゴリズムを後退安定といい、そのとき前進誤差は高々条件数と \(u\) の積程度です。""",
 [('Rounding','丸め',r"\operatorname{fl}(x)=x(1+\delta),\quad|\delta|\le u=2^{-p}"),
  ('Computed sum','計算した和',r"\operatorname{fl}(a+b)=a(1+\delta)+b(1+\delta)"),
  ('Forward error','前進誤差',r"\frac{|\hat y-y|}{|y|}\lesssim\kappa\cdot\text{backward error}")],
 r"With \(p=3\), the numbers in \([4,8)\) are \(4,5,6,7\), spacing \(1\), so \(\operatorname{fl}(5.3)=5\) and \(\delta=-0.3/5.3\approx-0.057\), within \(u=0.125\). Adding \(1+0.375\) in this format: the exact \(1.375\) lies halfway between \(1.25\) and \(1.5\) and rounds to the even significand, \(1.5\). The result is the exact sum of \(1\) and \(0.375\), each enlarged by \(\delta=1/11\approx0.091\le u\).",
 r"\(p=3\) では \([4,8)\) の数は \(4,5,6,7\) で間隔は \(1\) なので、\(\operatorname{fl}(5.3)=5\)、\(\delta=-0.3/5.3\approx-0.057\) で、\(u=0.125\) 以内です。この形式で \(1+0.375\) を計算すると、正確な \(1.375\) は \(1.25\) と \(1.5\) のちょうど中間にあり、仮数が偶数の \(1.5\) に丸められます。結果は、\(1\) と \(0.375\) をそれぞれ \(\delta=1/11\approx0.091\le u\) だけ大きくしたものの正確な和です。",
 r"Some texts define machine epsilon as the spacing \(2^{1-p}\) above \(1\), twice the unit roundoff used here. The toy format has no overflow, underflow or subnormal numbers.",
 r"文献によっては、マシンイプシロンを \(1\) の直上の間隔 \(2^{1-p}\) と定義しており、ここで使う単位丸め誤差の2倍です。この小さな形式にはオーバーフロー、アンダーフロー、非正規化数はありません。",
 r'Is \(0.1\) exactly representable in binary floating point?',r'\(0.1\) は2進浮動小数点数で正確に表せますか？',
 r"No: \(0.1=1/10\) has a factor \(5\) in its denominator, so its binary expansion repeats forever and is rounded; in double precision the stored value is \(0.1000000000000000055\ldots\)",r"いいえ。\(0.1=1/10\) の分母には因数 \(5\) があるので2進展開は無限に繰り返し、丸められます。倍精度で保存される値は \(0.1000000000000000055\ldots\) です。",
 [p('p',r'Significand bits \(p\)',r'仮数のビット数 \(p\)',2,6,1,3),p('x',r'Number \(x\)',r'数 \(x\)',.26,7.99,.01,5.3)])
lab(t,'na-roots','5. Root finding: bisection, Newton and secant','5. 求根：二分法、ニュートン法、セカント法',
 r"""To solve \(f(x)=0\) we iterate. Bisection keeps an interval on which \(f\) changes sign and halves it at each step: it always converges, but only linearly, gaining one binary digit per step, \(e_k\le(b-a)/2^{k+1}\).

Try: Choose a function and drag \(x_0\).

Newton's method follows the tangent line to the axis, \(x_{k+1}=x_k-f(x_k)/f'(x_k)\). Near a simple root a Taylor expansion gives \(e_{k+1}\approx\frac{f''(r)}{2f'(r)}e_k^2\): the error is squared, so the number of correct digits roughly doubles each step. That is order \(2\). The price is a derivative and no guarantee: started far away, or near a point where \(f'\) is small, the tangent can throw the iterate anywhere.

The secant method replaces \(f'(x_k)\) by the slope through the last two iterates; its error obeys \(e_{k+1}\approx Ce_ke_{k-1}\), which gives order equal to the golden ratio \(\frac{1+\sqrt5}2\approx1.618\), and since it needs only one new function value per step it is often faster than Newton in practice. At a multiple root \(f'(r)=0\) and both slow to linear convergence. The readout estimates each order from the last three errors.""",
 r"""\(f(x)=0\) を解くには反復します。二分法は \(f\) の符号が変わる区間を保ち、各ステップでそれを半分にします。必ず収束しますが1次収束にとどまり、1ステップに2進1桁ずつ、\(e_k\le(b-a)/2^{k+1}\) と進みます。

試す：関数を選び、\(x_0\) をドラッグしてください。

ニュートン法は接線に沿って軸まで進み、\(x_{k+1}=x_k-f(x_k)/f'(x_k)\) とします。単根の近くではテイラー展開から \(e_{k+1}\approx\frac{f''(r)}{2f'(r)}e_k^2\) となり、誤差が2乗されるので、正しい桁数は毎ステップほぼ倍になります。これが次数 \(2\) です。代償は導関数が必要なことと保証がないことです。遠くから始めたり、\(f'\) が小さい点の近くから始めたりすると、接線は反復をどこへでも飛ばします。

セカント法は \(f'(x_k)\) を直前の2つの反復を通る傾きで置き換えます。誤差は \(e_{k+1}\approx Ce_ke_{k-1}\) を満たし、次数は黄金比 \(\frac{1+\sqrt5}2\approx1.618\) になります。1ステップに新しい関数値を1つしか必要としないので、実際にはニュートン法より速いこともよくあります。重根では \(f'(r)=0\) で、どちらも1次収束に落ちます。読み取り欄は、最後の3つの誤差からそれぞれの次数を推定します。""",
 [("Newton's method",'ニュートン法',r"x_{k+1}=x_k-\frac{f(x_k)}{f'(x_k)}"),
  ("Error of Newton's method",'ニュートン法の誤差',r"e_{k+1}\approx\frac{f''(r)}{2f'(r)}e_k^2"),
  ('Secant method','セカント法',r"x_{k+1}=x_k-f(x_k)\frac{x_k-x_{k-1}}{f(x_k)-f(x_{k-1})}"),
  ('Order of the secant method','セカント法の次数',r"p=\tfrac{1+\sqrt5}2")],
 r"For \(x^3-2x-5\) (Wallis's example, root \(r\approx2.0945514815\)), Newton from \(x_0=3\) gives \(2.36\), \(2.1272\), \(2.09514\), \(2.0945517\): errors \(0.27\), \(0.033\), \(5.8\times10^{-4}\), \(1.9\times10^{-7}\). Each is about \(0.56\) times the square of the one before, and \(\frac{f''(r)}{2f'(r)}=\frac{6r}{2(3r^2-2)}\approx0.563\).",
 r"\(x^3-2x-5\)（ウォリスの例、根 \(r\approx2.0945514815\)）では、\(x_0=3\) からのニュートン法は \(2.36\)、\(2.1272\)、\(2.09514\)、\(2.0945517\) を与え、誤差は \(0.27\)、\(0.033\)、\(5.8\times10^{-4}\)、\(1.9\times10^{-7}\) です。どれも直前の誤差の2乗の約 \(0.56\) 倍で、\(\frac{f''(r)}{2f'(r)}=\frac{6r}{2(3r^2-2)}\approx0.563\) です。",
 r"Orders describe the final approach to the root; far from it, Newton's method can cycle or diverge. Once the error reaches the rounding level, about \(10^{-16}|r|\), no method improves further.",
 r"次数は根への最終的な近づき方を表すものです。根から遠いと、ニュートン法は循環したり発散したりすることがあります。誤差が丸めの水準（約 \(10^{-16}|r|\)）に達すると、どの方法もそれ以上よくなりません。",
 "Why does Newton's method slow down at a double root?",'重根でニュートン法が遅くなるのはなぜですか？',
 r"Near a root of multiplicity \(m\), \(f\approx c(x-r)^m\), and one Newton step multiplies the error by \(1-1/m\): linear convergence, ratio \(\tfrac12\) for a double root and \(\tfrac23\) for a triple one.",r"重複度 \(m\) の根の近くでは \(f\approx c(x-r)^m\) で、ニュートン法の1ステップは誤差を \(1-1/m\) 倍します。1次収束で、比は重根で \(\tfrac12\)、3重根で \(\tfrac23\) です。",
 [['fn','Function','関数',0,2,1,0,[[r'\(x^3-2x-5\)',r'\(x^3-2x-5\)'],[r'\(\cos x-x\)',r'\(\cos x-x\)'],[r'\((x-1)^3\)',r'\((x-1)^3\)']]],p('x0',r'Starting point \(x_0\)',r'初期値 \(x_0\)',.5,3.5,.05,3)])
lab(t,'na-gauss','6. Gaussian quadrature','6. ガウス求積',
 r"""A quadrature rule approximates \(\int_{-1}^1f(x)\,dx\) by a weighted sum \(\sum_iw_if(x_i)\). With fixed equally spaced nodes, the best weights integrate polynomials of degree up to \(n-1\) exactly, as the trapezoid and Simpson rules do.

Try: Compare the error with the trapezoid rule on the same number of function values.

Gauss saw in 1814 that freeing the nodes doubles the power: with \(n\) nodes at the roots of the Legendre polynomial \(P_n\) and the right weights, the rule is exact for every polynomial of degree \(2n-1\), and no rule with \(n\) nodes can do better, since \(\prod_i(x-x_i)^2\) has degree \(2n\) and a positive integral but is zero at every node. The proof is orthogonality: divide a polynomial of degree \(2n-1\) by \(P_n\); the quotient has degree below \(n\) and so integrates to zero against \(P_n\), and the remainder is integrated exactly by interpolation at the nodes.

The weights are positive and sum to \(2\), which makes the rule stable, and for an analytic integrand the error falls geometrically with \(n\). The left figure shows the rule as rectangles of width \(w_i\) and height \(f(x_i)\); they tile \([-1,1]\), and each contains its node.""",
 r"""求積公式は \(\int_{-1}^1f(x)\,dx\) を重み付きの和 \(\sum_iw_if(x_i)\) で近似します。節点を等間隔に固定すると、最良の重みでも正確に積分できるのは \(n-1\) 次までの多項式で、台形則やシンプソン則がその例です。

試す：同じ個数の関数値を使う台形則と誤差を比べてください。

ガウスは1814年、節点も自由に選べば次数が倍になることに気づきました。ルジャンドル多項式 \(P_n\) の根に \(n\) 個の節点を置き、正しい重みを選ぶと、\(2n-1\) 次までのすべての多項式に対して正確になります。\(\prod_i(x-x_i)^2\) は \(2n\) 次で積分が正なのにどの節点でも0なので、\(n\) 個の節点ではこれ以上はできません。証明は直交性です。\(2n-1\) 次の多項式を \(P_n\) で割ると、商は \(n\) 次未満なので \(P_n\) との積の積分は0になり、余りは節点での補間によって正確に積分されます。

重みは正で和は \(2\) なので公式は安定で、解析的な被積分関数では誤差は \(n\) に対して幾何級数的に減ります。左の図は、公式を幅 \(w_i\)、高さ \(f(x_i)\) の長方形として示します。長方形は \([-1,1]\) を敷き詰め、各長方形はその節点を含みます。""",
 [('Quadrature rule','求積公式',r"\int_{-1}^{1}f(x)\,dx\approx\sum_{i=1}^{n}w_if(x_i)"),
  ('Nodes','節点',r"P_n(x_i)=0"),
  ('Weights','重み',r"w_i=\frac{2}{(1-x_i^2)\,P_n'(x_i)^2}"),
  ('Degree of exactness','正確に積分できる次数',r"\text{exact for }\deg f\le2n-1")],
 r"The \(3\)-point rule has nodes \(0,\pm\sqrt{3/5}\) and weights \(\tfrac89,\tfrac59,\tfrac59\). For \(e^x\) it gives \(\tfrac59(e^{0.7746}+e^{-0.7746})+\tfrac89\approx2.35034\) against the exact \(e-e^{-1}\approx2.35040\), an error of \(6.6\times10^{-5}\); with \(5\) points the error is \(8\times10^{-10}\), while the trapezoid rule on \(9\) points is still off by \(0.012\).",
 r"3点公式の節点は \(0,\pm\sqrt{3/5}\)、重みは \(\tfrac89,\tfrac59,\tfrac59\) です。\(e^x\) に対しては \(\tfrac59(e^{0.7746}+e^{-0.7746})+\tfrac89\approx2.35034\) となり、厳密値 \(e-e^{-1}\approx2.35040\) との誤差は \(6.6\times10^{-5}\) です。5点では誤差は \(8\times10^{-10}\) ですが、9点の台形則でもまだ \(0.012\) ずれています。",
 r"Gaussian rules shine for smooth integrands; at an endpoint singularity such as \(\sqrt{1-x^2}\), or for periodic functions over a full period (where the trapezoid rule is spectrally accurate), other rules can do as well or better.",
 r"ガウス則は滑らかな被積分関数で威力を発揮します。\(\sqrt{1-x^2}\) のような端点の特異性がある場合や、周期関数を1周期積分する場合（台形則がスペクトル精度をもつ）には、ほかの公式が同等以上になることがあります。",
 r'Why can no \(n\)-point rule be exact for all polynomials of degree \(2n\)?',r'\(n\) 点の公式が \(2n\) 次のすべての多項式に対して正確にはなり得ないのはなぜですか？',
 r"The polynomial \(\prod_i(x-x_i)^2\) has degree \(2n\) and a positive integral, but the rule gives \(0\) because it vanishes at every node.",r"多項式 \(\prod_i(x-x_i)^2\) は \(2n\) 次で積分は正ですが、どの節点でも0になるので、公式は \(0\) を与えるからです。",
 [p('n',r'Nodes \(n\)',r'節点の数 \(n\)',1,10,1,3),['fn','Integrand','被積分関数',0,3,1,0,[[r'\(e^x\)',r'\(e^x\)'],[r'\(x^6\)',r'\(x^6\)'],[r'\(1/(1+25x^2)\)',r'\(1/(1+25x^2)\)'],[r'\(\sqrt{1-x^2}\)',r'\(\sqrt{1-x^2}\)']]]])

# Expansion topics: compact, source-backed labs designed for the shared 2D renderer.
def add_expansion(slug,en,ja,desc,jdesc,group,pre,jpre,source,url,labs):
 t=topic(slug,en,ja,desc,jdesc,group,pre,jpre,source,url)
 for x in labs: lab(t,*x)
 return t

def L(i,en,ja,body,jbody,formula,ex,jex,ca,jca,q,jq,a,ja_,params):
 return (i,en,ja,body,jbody,formula,ex,jex,ca,jca,q,jq,a,ja_,params)

add_expansion('number-theory','Number theory: patterns in the integers','数論：整数のパターン',r"""Number theory studies the whole numbers and the patterns hidden in their arithmetic. Its basic tool is the congruence: \(a\equiv b\pmod n\) when \(n\) divides \(a-b\), so that arithmetic modulo \(n\) runs on a clock with \(n\) hours.

Euclid's algorithm finds the greatest common divisor of two numbers by repeated division, and run backwards it writes the divisor as a combination \(xa+yb\), Bézout's identity. That identity solves linear congruences and proves the Chinese remainder theorem: conditions modulo coprime moduli can always be met at once. The primes are the atoms of multiplication; the sieve of Eratosthenes finds them, and the prime number theorem says that about \(x/\ln x\) of them lie below \(x\).

The numbers coprime to \(n\) form a group under multiplication with \(\varphi(n)\) elements, and the Fermat–Euler theorem \(a^{\varphi(n)}\equiv1\) follows from the fact that multiplying by \(a\) only reorders them. For some moduli one element, a primitive root, generates the whole group, turning multiplication into addition of exponents.

RSA encryption is built from these facts: raising to a public power modulo \(N=pq\) is easy, and undoing it needs \(\varphi(N)\), which needs the factors.

The experiments wind the integers onto a clock, run the sieve, take an RSA key apart, run Euclid's algorithm and solve simultaneous congruences, watch multiplication permute the units, and draw the powers of a primitive root.""",r"""数論は整数とその算術に隠れたパターンを調べます。基本の道具は合同式で、\(n\) が \(a-b\) を割り切るとき \(a\equiv b\pmod n\) と書きます。\(n\) を法とする算術は、\(n\) 時間の時計の上の計算です。

ユークリッドの互除法は割り算を繰り返して2数の最大公約数を求め、逆にたどると公約数を \(xa+yb\) の形に表します。これがベズーの等式です。この等式は1次合同式を解き、中国剰余定理を証明します。互いに素な法についての条件は、いつでも同時に満たせます。素数は乗法の原子です。エラトステネスの篩で素数を見つけることができ、素数定理によれば \(x\) 以下の素数はおよそ \(x/\ln x\) 個です。

\(n\) と互いに素な数は乗法について \(\varphi(n)\) 個の元をもつ群をなし、フェルマー・オイラーの定理 \(a^{\varphi(n)}\equiv1\) は、\(a\) を掛けてもそれらの順序が入れ替わるだけであることから導かれます。法によっては1つの元、原始根が群全体を生成し、乗法を指数の加法に変えます。

RSA 暗号はこれらの事実から作られています。\(N=pq\) を法として公開された指数でべき乗するのは簡単ですが、元に戻すには \(\varphi(N)\) が必要で、それには素因数が必要です。

実験では、整数を時計に巻き付け、篩を動かし、RSA 鍵を分解し、ユークリッドの互除法で連立合同式を解き、乗法が単数を並べ替える様子を見て、原始根のべきを描きます。""",'foundations','Algebra and proof','代数と証明','MIT OpenCourseWare · Number Theory','https://ocw.mit.edu/courses/18-781-theory-of-numbers-spring-2012/',[
L('modular','1. Modular clocks','1. 合同式の時計',
 r"""Two integers are congruent modulo \(n\), written \(a\equiv b\pmod n\), when \(n\) divides their difference, or equivalently when they leave the same remainder on division by \(n\). Each integer falls into exactly one of the \(n\) residue classes \(0,1,\dots,n-1\), so congruence is an equivalence relation that sorts the integers into \(n\) bins.

Try: Change \(n\), \(a\) and \(b\), and press Play to walk the steps.

The left figure makes this literal: the integers are wound onto a clock with \(n\) hours, one turn of the spiral for every \(n\) integers, and two integers are congruent exactly when they land on the same ray.

Congruence respects arithmetic. If \(a\equiv a'\) and \(b\equiv b'\), then \(a+b\equiv a'+b'\) and \(ab\equiv a'b'\), so we may reduce at any stage of a calculation and work with small remainders only. On the right, multiplication is drawn as repeated addition: \(b\) steps of size \(a\) from \(0\) end on the hour \(ab\bmod n\), and replacing the step \(a\) by its remainder does not change where you land.""",
 r"""2つの整数の差を \(n\) が割り切るとき、つまり \(n\) で割った余りが等しいとき、\(n\) を法として合同といい \(a\equiv b\pmod n\) と書きます。どの整数も \(n\) 個の剰余類 \(0,1,\dots,n-1\) のちょうど1つに入るので、合同は整数を \(n\) 個の箱に分ける同値関係です。

試す：\(n\)、\(a\)、\(b\) を変え、再生を押して歩みをたどってください。

左の図はこれをそのまま描いています。整数を \(n\) 時間の時計に巻き付け、\(n\) 個ごとに螺旋を1周させると、2つの整数が合同なのは同じ半直線上に来るときに限ります。

合同は算術と両立します。\(a\equiv a'\)、\(b\equiv b'\) なら \(a+b\equiv a'+b'\)、\(ab\equiv a'b'\) なので、計算のどの段階で余りに置き換えてもよく、小さな余りだけで計算できます。右の図では乗法を繰り返しの足し算として描きます。\(0\) から大きさ \(a\) の歩幅で \(b\) 歩進むと時刻 \(ab\bmod n\) に着き、歩幅 \(a\) をその余りに置き換えても着く場所は変わりません。""",
 [('Congruence','合同',r"a\equiv b\pmod n\iff n\mid(a-b)"),
  ('Arithmetic','演算との両立',r"\begin{aligned}&a\equiv a',\ b\equiv b'\\&\quad\Rightarrow\ a+b\equiv a'+b',\ ab\equiv a'b'\end{aligned}")],
 r"For \(n=12\), \(17\) and \(5\) lie on the same ray, since \(17-5=12\). Their product \(85=7\cdot12+1\) is \(\equiv1\), and indeed \(5\cdot5=25\equiv1\) as well: reducing \(17\) to \(5\) first gives the same hour. Likewise \(10^{100}\bmod 3\) is \(1\), because \(10\equiv1\pmod 3\).",
 r"\(n=12\) では \(17\) と \(5\) は同じ半直線上にあります。\(17-5=12\) だからです。積 \(85=7\cdot12+1\) は \(\equiv1\) で、実際 \(5\cdot5=25\equiv1\) でもあります。先に \(17\) を \(5\) に置き換えても同じ時刻に着きます。同じように \(10\equiv1\pmod 3\) なので \(10^{100}\bmod 3\) は \(1\) です。",
 r"Division does not always respect congruence: \(2\cdot3\equiv2\cdot9\pmod{12}\) but \(3\not\equiv9\). You may cancel a factor only when it is coprime to \(n\).",
 r"割り算は合同と両立するとは限りません。\(2\cdot3\equiv2\cdot9\pmod{12}\) ですが \(3\not\equiv9\) です。約分してよいのは、その因数が \(n\) と互いに素なときだけです。",
 'Why does multiplication preserve congruence?','乗法が合同を保つのはなぜですか？',
 r"If \(n\) divides \(a-a'\), it divides \(ab-a'b=(a-a')b\), so \(ab\equiv a'b\). On the clock, steps of size \(a\) and of size \(a\bmod n\) reach the same hours.",r"\(n\) が \(a-a'\) を割り切るなら \(ab-a'b=(a-a')b\) も割り切るので \(ab\equiv a'b\) です。時計の上では、歩幅 \(a\) と歩幅 \(a\bmod n\) は同じ時刻に到達します。",
 [p('n',r'Modulus \(n\)',r'法 \(n\)',3,20,1,12),p('a',r'First integer \(a\)',r'整数 \(a\)',0,40,1,17),p('b',r'Second integer \(b\)',r'整数 \(b\)',0,40,1,5)]),
L('sieve','2. Sieve of Eratosthenes','2. エラトステネスの篩',
 r"""A prime is an integer greater than \(1\) whose only positive divisors are \(1\) and itself, and every integer factors into primes in exactly one way. The sieve of Eratosthenes finds all primes up to a limit \(x\) without a single division.

Try: Press Play to run the sieve prime by prime.

Write out the numbers \(2,\dots,x\). The smallest one, \(2\), is prime: cross out its multiples. The next survivor, \(3\), is prime: cross out its multiples, and so on. Two shortcuts make it fast. Each prime \(p\) may start crossing out at \(p^2\), because a smaller multiple \(kp\) with \(k<p\) has a smaller prime factor and is already gone. And the sieving can stop at \(\sqrt x\), because a composite number \(ab\) with \(a\le b\) has \(a\le\sqrt{ab}\).

Here each prime crosses out its multiples in its own color, so every composite shows its smallest prime factor. The right figure compares the prime counting function \(\pi(x)\) with the two classical approximations \(x/\ln x\) and the logarithmic integral \(\operatorname{li}(x)\). The prime number theorem says that both ratios tend to \(1\).""",
 r"""素数とは \(1\) より大きく、正の約数が \(1\) と自分自身だけである整数で、どの整数もただ1通りに素数の積に分解されます。エラトステネスの篩は、割り算を1回もせずに上限 \(x\) までの素数をすべて見つけます。

試す：再生を押すと素数ごとに篩が進みます。

\(2,\dots,x\) を書き並べます。最小の \(2\) は素数なので、その倍数を消します。次に残った \(3\) は素数なので、その倍数を消し、以下同様に続けます。2つの工夫で速くなります。素数 \(p\) は \(p^2\) から消し始めればよく、\(k<p\) の倍数 \(kp\) はより小さな素因数をもつのですでに消えています。また \(\sqrt x\) で止めてよく、\(a\le b\) の合成数 \(ab\) では \(a\le\sqrt{ab}\) だからです。

ここでは素数ごとに自分の色で倍数を消すので、合成数はどれも最小の素因数の色になります。右の図は素数計数関数 \(\pi(x)\) を、2つの古典的な近似 \(x/\ln x\) と対数積分 \(\operatorname{li}(x)\) と比べます。素数定理によれば、どちらの比も \(1\) に近づきます。""",
 [('Prime counting function','素数計数関数',r"\pi(x)=\#\{p\le x:\ p\text{ prime}\}"),
  ('Prime number theorem','素数定理',r"\begin{aligned}\pi(x)&\sim\frac{x}{\ln x}\\&\sim\operatorname{li}(x)\\&=\int_2^x\frac{dt}{\ln t}+\operatorname{li}(2)\end{aligned}")],
 r"Up to \(100\) the sieving primes are \(2,3,5,7\), since \(11^2=121>100\). What survives gives \(\pi(100)=25\), while \(100/\ln100\approx21.7\) and \(\operatorname{li}(100)\approx30.1\). Up to \(30\) there are ten primes, and \(\sqrt{30}\approx5.5\), so \(2,3,5\) suffice.",
 r"\(100\) までなら \(11^2=121>100\) なので、篩に使う素数は \(2,3,5,7\) です。残ったものから \(\pi(100)=25\) で、これに対し \(100/\ln100\approx21.7\)、\(\operatorname{li}(100)\approx30.1\) です。\(30\) までの素数は10個で、\(\sqrt{30}\approx5.5\) なので \(2,3,5\) で足ります。",
 r"\(\pi(x)\) is neither \(x/\ln x\) nor \(\operatorname{li}(x)\) for finite \(x\); the prime number theorem only says the ratios tend to \(1\), and \(\operatorname{li}(x)\) is much the closer of the two.",
 r"有限の \(x\) では \(\pi(x)\) は \(x/\ln x\) とも \(\operatorname{li}(x)\) とも一致しません。素数定理が述べるのは比が \(1\) に近づくことだけで、2つのうち \(\operatorname{li}(x)\) の方がずっと近い値です。",
 r'Why can crossing out stop at \(\sqrt x\), and why start each prime at \(p^2\)?',r'消去を \(\sqrt x\) で止めてよいのはなぜですか？また各素数を \(p^2\) から始めるのはなぜですか？',
 r"A composite number has a prime factor no larger than its square root, and any multiple \(kp\) with \(k<p\) has a smaller prime factor, so it was already crossed out.",r"合成数には平方根以下の素因数があるからです。また \(k<p\) の倍数 \(kp\) はより小さな素因数をもつので、すでに消されています。",
 [p('limit',r'Upper limit \(x\)',r'上限 \(x\)',20,120,1,60)]),
L('rsa','3. RSA from the inside','3. RSA の仕組み',
 r"""RSA turns the Fermat–Euler theorem into a lock. Choose two different primes \(p\) and \(q\) and publish \(N=pq\) together with an exponent \(e\) coprime to \(\varphi(N)=(p-1)(q-1)\). Anyone can encrypt a message \(m<N\) as \(c=m^e\bmod N\).

Try: Choose two primes and an exponent, and check that every row and every column of the left plot holds exactly one dot.

The private key is the inverse \(d\) of \(e\) modulo \(\varphi(N)\), found by the extended Euclidean algorithm, so that \(ed=1+t\,\varphi(N)\). Decryption raises \(c\) to the power \(d\): \(c^d=m^{ed}=m\,(m^{\varphi(N)})^t\equiv m\) by Euler's theorem, and for squarefree \(N\) this even holds when \(m\) shares a factor with \(N\). Computing \(d\) needs \(\varphi(N)\), and knowing \(\varphi(N)\) is as hard as factoring \(N\), since \(p\) and \(q\) are the roots of \(z^2-(N-\varphi(N)+1)z+N\).

The left plot shows encryption for every message at once: one dot per row and per column, a permutation of the residues. The right plot shows why decryption works: the powers \(m^k\) repeat, and step \(ed\) lands on \(m\) again. Real keys use primes of about \(1024\) bits, so that \(N\) has over \(600\) decimal digits.""",
 r"""RSA はフェルマー・オイラーの定理を鍵に変えたものです。異なる2つの素数 \(p\)、\(q\) を選び、\(N=pq\) と、\(\varphi(N)=(p-1)(q-1)\) と互いに素な指数 \(e\) を公開します。誰でもメッセージ \(m<N\) を \(c=m^e\bmod N\) に暗号化できます。

試す：二つの素数と指数を選び、左の図のどの行にもどの列にも点がちょうど一つあることを確かめてください。

秘密鍵は \(\varphi(N)\) を法とする \(e\) の逆元 \(d\) で、拡張ユークリッドの互除法で求められ、\(ed=1+t\,\varphi(N)\) を満たします。復号では \(c\) を \(d\) 乗します。オイラーの定理により \(c^d=m^{ed}=m\,(m^{\varphi(N)})^t\equiv m\) で、\(N\) が平方因子をもたなければ \(m\) が \(N\) と共通因数をもつ場合にも成り立ちます。\(d\) の計算には \(\varphi(N)\) が必要で、\(\varphi(N)\) を知ることは \(N\) の素因数分解と同じくらい難しい問題です。\(p\) と \(q\) は \(z^2-(N-\varphi(N)+1)z+N\) の根だからです。

左の図はすべてのメッセージの暗号化を同時に示し、各行・各列に点が1つずつある剰余の置換になっています。右の図は復号がうまくいく理由を示します。べき \(m^k\) は繰り返し、\(ed\) 番目で再び \(m\) に戻ります。実際の鍵は約 \(1024\) ビットの素数を使い、\(N\) は10進で \(600\) 桁を超えます。""",
 [('Public modulus','公開する法',r"\begin{aligned}N&=pq\\\varphi(N)&=(p-1)(q-1)\end{aligned}"),
  ('Key pair','鍵の組',r"ed\equiv1\pmod{\varphi(N)}"),
  ('Encryption and decryption','暗号化と復号',r"c\equiv m^e,\quad m\equiv c^d\pmod N")],
 r"Take \(p=61\), \(q=53\): \(N=3233\) and \(\varphi(N)=60\cdot52=3120\). With \(e=17\), Euclid gives \(3120=183\cdot17+9\), \(17=1\cdot9+8\), \(9=1\cdot8+1\), and back substitution gives \(1=-367\cdot17+2\cdot3120\), so \(d\equiv-367\equiv2753\). Check: \(17\cdot2753=46801=15\cdot3120+1\). The message \(m=65\) encrypts to \(c=65^{17}\bmod3233=2790\), and \(2790^{2753}\bmod3233=65\).",
 r"\(p=61\)、\(q=53\) とすると \(N=3233\)、\(\varphi(N)=60\cdot52=3120\) です。\(e=17\) に対してユークリッドの互除法は \(3120=183\cdot17+9\)、\(17=1\cdot9+8\)、\(9=1\cdot8+1\) を与え、逆にたどると \(1=-367\cdot17+2\cdot3120\) なので \(d\equiv-367\equiv2753\) です。確認すると \(17\cdot2753=46801=15\cdot3120+1\) です。メッセージ \(m=65\) は \(c=65^{17}\bmod3233=2790\) に暗号化され、\(2790^{2753}\bmod3233=65\) に戻ります。",
 r"Textbook RSA as shown here is not secure: it is deterministic and small messages can be recovered. Real systems add randomized padding (OAEP) and use \(e=65537\).",
 r"ここで示す教科書どおりの RSA は安全ではありません。決定的で、小さなメッセージは復元できてしまいます。実際の方式ではランダムなパディング（OAEP）を加え、\(e=65537\) を使います。",
 'What makes the decryption exponent special?','復号指数が特別なのはなぜですか？',
 r"It is an inverse of \(e\) modulo \(\varphi(N)\), so \(m^{ed}=m\,(m^{\varphi(N)})^t\equiv m\) by Euler's theorem; for squarefree \(N\) this holds even when \(m\) shares a factor with \(N\).",r"\(\varphi(N)\) を法とする \(e\) の逆元なので、オイラーの定理により \(m^{ed}=m\,(m^{\varphi(N)})^t\equiv m\) となります。\(N\) が平方因子をもたなければ、\(m\) が \(N\) と共通因数をもつ場合にも成り立ちます。",
 [['p',r'Prime \(p\)',r'素数 \(p\)',0,4,1,1,[['3','3'],['5','5'],['7','7'],['11','11'],['13','13']]],['q',r'Prime \(q\)',r'素数 \(q\)',0,4,1,2,[['5','5'],['7','7'],['11','11'],['13','13'],['17','17']]],p('m',r'Message \(m\)',r'メッセージ \(m\)',2,40,1,7)]),
L('nt-euclid-crt','4. Euclid, Bézout and the Chinese remainder theorem','4. ユークリッド、ベズー、中国剰余定理',
 r"""Euclid's algorithm finds \(\gcd(a,b)\) by repeated division. Write \(a=qb+r\) with \(0\le r<b\); every common divisor of \(a\) and \(b\) also divides \(r=a-qb\), and conversely, so \(\gcd(a,b)=\gcd(b,r)\). Replace \((a,b)\) by \((b,r)\) and repeat; the remainders shrink, and the last nonzero one is the greatest common divisor. Run backwards, the same divisions express it as a combination \(\gcd(a,b)=xa+yb\) with integers \(x,y\): Bézout's identity.

Try: The left figure draws each division as a bar of length \(a\) cut into \(q\) copies of \(b\) and a remainder; press Play to run it.

Bézout's identity solves simultaneous congruences. To find \(x\) with \(x\equiv r\pmod m\) and \(x\equiv s\pmod n\) for coprime \(m,n\), write \(um+vn=1\). Then \(vn\) is \(\equiv1\) modulo \(m\) and \(\equiv0\) modulo \(n\), and \(um\) the other way round, so \(x=r\,vn+s\,um\) works, and it is unique modulo \(mn\): the Chinese remainder theorem. On the right, the two combs mark the solutions of each congruence separately; drag their first teeth and watch where they meet.""",
 r"""ユークリッドの互除法は割り算の繰り返しで \(\gcd(a,b)\) を求めます。\(0\le r<b\) として \(a=qb+r\) と書くと、\(a\) と \(b\) の公約数はすべて \(r=a-qb\) も割り切り、逆も成り立つので \(\gcd(a,b)=\gcd(b,r)\) です。\((a,b)\) を \((b,r)\) に置き換えて繰り返すと余りは小さくなり、最後の0でない余りが最大公約数です。同じ割り算を逆にたどると、整数 \(x,y\) を使って \(\gcd(a,b)=xa+yb\) と表せます。これがベズーの等式です。

試す：左の図は各割り算を、長さ \(a\) の棒を \(b\) の \(q\) 個の写しと余りに切る形で描きます。再生を押すと実行されます。

ベズーの等式は連立合同式を解きます。互いに素な \(m,n\) に対し \(x\equiv r\pmod m\) かつ \(x\equiv s\pmod n\) となる \(x\) を求めるには、\(um+vn=1\) と書きます。すると \(vn\) は \(m\) を法として \(\equiv1\)、\(n\) を法として \(\equiv0\) で、\(um\) はその逆なので、\(x=r\,vn+s\,um\) が解になり、\(mn\) を法として一意です。これが中国剰余定理です。右の図の2つの櫛はそれぞれの合同式の解を別々に示します。最初の歯をドラッグして、どこで重なるかを見てください。""",
 [('Euclid and Bézout','ユークリッドとベズー',r"\gcd(a,b)=\gcd(b,\,a-qb)=xa+yb"),
  ('Chinese remainder theorem','中国剰余定理',r"\begin{aligned}&x\equiv r\ (m),\ x\equiv s\ (n),\ um+vn=1\\&\quad\Rightarrow\ x\equiv r\,vn+s\,um\pmod{mn}\end{aligned}")],
 r"Solve \(x\equiv2\pmod5\), \(x\equiv3\pmod7\). Euclid: \(7=1\cdot5+2\), \(5=2\cdot2+1\). Back substitution: \(1=5-2\cdot2=5-2(7-5)=3\cdot5-2\cdot7\), so \(u=3\), \(v=-2\). Then \(x=2\cdot(-14)+3\cdot15=17\), and indeed \(17=3\cdot5+2=2\cdot7+3\). Every solution is \(17+35k\).",
 r"\(x\equiv2\pmod5\)、\(x\equiv3\pmod7\) を解きます。互除法は \(7=1\cdot5+2\)、\(5=2\cdot2+1\) です。逆にたどると \(1=5-2\cdot2=5-2(7-5)=3\cdot5-2\cdot7\) なので \(u=3\)、\(v=-2\) です。すると \(x=2\cdot(-14)+3\cdot15=17\) で、実際 \(17=3\cdot5+2=2\cdot7+3\) です。解はすべて \(17+35k\) です。",
 r"When \(g=\gcd(m,n)>1\), the system has a solution only if \(r\equiv s\pmod g\), and then it is unique modulo \(\operatorname{lcm}(m,n)\), not modulo \(mn\).",
 r"\(g=\gcd(m,n)>1\) のとき、連立合同式が解をもつのは \(r\equiv s\pmod g\) の場合だけで、そのとき解は \(mn\) ではなく \(\operatorname{lcm}(m,n)\) を法として一意です。",
 "Why does Euclid's algorithm stop quickly?",r'ユークリッドの互除法がすぐに終わるのはなぜですか？',
 r"Every two steps the remainder at least halves, so the number of steps is at most about \(2\log_2 b\); consecutive Fibonacci numbers are the slowest case (Lamé).",r"2ステップごとに余りは少なくとも半分になるので、ステップ数は高々約 \(2\log_2 b\) です。最も遅いのは連続するフィボナッチ数の場合です（ラメの定理）。",
 [p('m',r'First modulus \(m\)',r'第1の法 \(m\)',2,20,1,5),p('n',r'Second modulus \(n\)',r'第2の法 \(n\)',2,20,1,7),p('r',r'Residue \(r\) modulo \(m\)',r'\(m\) を法とする剰余 \(r\)',0,19,1,2),p('s',r'Residue \(s\) modulo \(n\)',r'\(n\) を法とする剰余 \(s\)',0,19,1,3)]),
L('nt-fermat-euler','5. The Fermat–Euler theorem and its proof','5. フェルマー・オイラーの定理とその証明',
 r"""The units modulo \(n\) are the residues coprime to \(n\); there are \(\varphi(n)\) of them, and they are exactly the residues with a multiplicative inverse, since \(\gcd(a,n)=1\) means \(xa+yn=1\) for some \(x,y\). Fermat's little theorem says \(a^{p-1}\equiv1\pmod p\) for a prime \(p\) not dividing \(a\), and Euler extended it to \(a^{\varphi(n)}\equiv1\pmod n\) for every unit \(a\).

Try: Change \(a\) and follow the arrows: every unit is hit exactly once, unless \(a\) shares a factor with \(n\).

The proof is the figure on the left. Multiplying by a unit \(a\) sends units to units, and it is one to one because \(a\) can be canceled, so it only reorders the units: each arrow \(x\mapsto ax\) points to another unit, and every unit is hit exactly once. Therefore the product of all the units equals the product of all the units times \(a\): \(\prod_u u\equiv\prod_u(au)=a^{\varphi(n)}\prod_u u\). The product is itself a unit, so it cancels and leaves \(a^{\varphi(n)}\equiv1\).

The arrows fall into cycles of equal length, the order of \(a\), which therefore divides \(\varphi(n)\). The right figure tracks the powers \(a^k\), which come back to \(1\) every \(\operatorname{ord}(a)\) steps. Try an \(a\) that shares a factor with \(n\) and watch the argument fail.""",
 r"""\(n\) を法とする単数とは \(n\) と互いに素な剰余のことで、\(\varphi(n)\) 個あります。\(\gcd(a,n)=1\) はある \(x,y\) で \(xa+yn=1\) となることなので、単数はちょうど乗法の逆元をもつ剰余です。フェルマーの小定理は、素数 \(p\) が \(a\) を割り切らなければ \(a^{p-1}\equiv1\pmod p\) であることを述べ、オイラーはこれをすべての単数 \(a\) に対する \(a^{\varphi(n)}\equiv1\pmod n\) に拡張しました。

試す：\(a\) を変えて矢印をたどってください。\(a\) が \(n\) と共通因数をもたない限り、どの単数にもちょうど一回ずつ当たります。

証明は左の図そのものです。単数 \(a\) を掛けると単数は単数に移り、\(a\) で約分できるので1対1です。したがって単数の順序を入れ替えるだけで、各矢印 \(x\mapsto ax\) は別の単数を指し、どの単数もちょうど1回ずつ指されます。よって全単数の積は、全単数に \(a\) を掛けたものの積に等しく、\(\prod_u u\equiv\prod_u(au)=a^{\varphi(n)}\prod_u u\) です。この積自身が単数なので約分でき、\(a^{\varphi(n)}\equiv1\) が残ります。

矢印は同じ長さ、つまり \(a\) の位数の巡回に分かれるので、位数は \(\varphi(n)\) を割り切ります。右の図はべき \(a^k\) を追い、\(\operatorname{ord}(a)\) ステップごとに \(1\) に戻ります。\(n\) と共通因数をもつ \(a\) を選び、議論が破綻する様子も見てください。""",
 [('Fermat–Euler theorem','フェルマー・オイラーの定理',r"\gcd(a,n)=1\ \Rightarrow\ a^{\varphi(n)}\equiv1\pmod n"),
  ('Product of the units','単数の積',r"\prod_u u\equiv\prod_u au=a^{\varphi(n)}\prod_u u"),
  ('Order of an element','元の位数',r"\operatorname{ord}(a)\mid\varphi(n)")],
 r"For \(n=15\) the units are \(1,2,4,7,8,11,13,14\), so \(\varphi(15)=8\). Multiplication by \(2\) gives the cycles \(1\to2\to4\to8\to1\) and \(7\to14\to13\to11\to7\), each of length \(\operatorname{ord}(2)=4\), and \(2^8=256=17\cdot15+1\equiv1\). For a prime, \(3^{6}=729=104\cdot7+1\equiv1\pmod7\).",
 r"\(n=15\) では単数は \(1,2,4,7,8,11,13,14\) で、\(\varphi(15)=8\) です。\(2\) を掛ける写像は巡回 \(1\to2\to4\to8\to1\) と \(7\to14\to13\to11\to7\) に分かれ、どちらも長さ \(\operatorname{ord}(2)=4\) で、\(2^8=256=17\cdot15+1\equiv1\) です。素数では \(3^{6}=729=104\cdot7+1\equiv1\pmod7\) です。",
 r"The converse fails: \(a^{n-1}\equiv1\pmod n\) does not prove \(n\) prime. The Carmichael number \(561=3\cdot11\cdot17\) satisfies it for every \(a\) coprime to \(561\).",
 r"逆は成り立ちません。\(a^{n-1}\equiv1\pmod n\) から \(n\) が素数とは言えません。カーマイケル数 \(561=3\cdot11\cdot17\) は、\(561\) と互いに素なすべての \(a\) でこれを満たします。",
 r'Why must \(\operatorname{ord}(a)\) divide \(\varphi(n)\)?',r'\(\operatorname{ord}(a)\) が \(\varphi(n)\) を割り切らなければならないのはなぜですか？',
 r"The cycles of \(x\mapsto ax\) are the cosets \(u\langle a\rangle\); they all have \(\operatorname{ord}(a)\) elements and together cover the \(\varphi(n)\) units, as in Lagrange's theorem.",r"\(x\mapsto ax\) の巡回は剰余類 \(u\langle a\rangle\) で、どれも \(\operatorname{ord}(a)\) 個の元をもち、合わせて \(\varphi(n)\) 個の単数を覆うからです。ラグランジュの定理と同じ議論です。",
 [p('n',r'Modulus \(n\)',r'法 \(n\)',2,36,1,15),p('a',r'Multiplier \(a\)',r'乗数 \(a\)',1,35,1,2)]),
L('nt-primitive-roots','6. Primitive roots and discrete logarithms','6. 原始根と離散対数',
 r"""The order of a unit \(g\) modulo \(n\) is the least \(k\ge1\) with \(g^k\equiv1\); by the Fermat–Euler theorem it divides \(\varphi(n)\). A primitive root is a unit of the largest possible order, \(\varphi(n)\). Then its powers \(g^0,g^1,\dots,g^{\varphi(n)-1}\) run through every unit exactly once, and every unit \(x\) has an exponent \(k=\log_g x\), its discrete logarithm, with \(g^k\equiv x\). Multiplication becomes addition of exponents modulo \(\varphi(n)\), just as ordinary logarithms turn products into sums.

Try: The right figure gives the order of every unit; click a unit on the circle to take it as the base.

Gauss proved that primitive roots exist exactly for \(n=1,2,4,p^k\) and \(2p^k\) with \(p\) an odd prime, and that then there are \(\varphi(\varphi(n))\) of them. For a prime the key fact is that a polynomial of degree \(d\) has at most \(d\) roots modulo \(p\), so at most \(d\) units satisfy \(x^d=1\), and a counting argument leaves room for elements of every order dividing \(p-1\).

The left figure joins the powers of \(g\) in order and writes each exponent inside the circle; a primitive root draws a polygon through every unit.""",
 r"""\(n\) を法とする単数 \(g\) の位数とは、\(g^k\equiv1\) となる最小の \(k\ge1\) で、フェルマー・オイラーの定理によりそれは \(\varphi(n)\) を割り切ります。原始根とは、可能な最大の位数 \(\varphi(n)\) をもつ単数です。そのべき \(g^0,g^1,\dots,g^{\varphi(n)-1}\) はすべての単数をちょうど1回ずつ通り、どの単数 \(x\) にも \(g^k\equiv x\) となる指数 \(k=\log_g x\)、つまり離散対数があります。通常の対数が積を和に変えるのと同じように、乗法は \(\varphi(n)\) を法とする指数の加法になります。

試す：右の図は各単数の位数です。円上の単数をクリックすると底になります。

ガウスは、原始根が存在するのはちょうど \(n=1,2,4,p^k,2p^k\)（\(p\) は奇素数）のときで、そのとき \(\varphi(\varphi(n))\) 個あることを証明しました。素数の場合の要点は、\(d\) 次多項式は \(p\) を法として高々 \(d\) 個の根しかもたないことです。\(x^d=1\) を満たす単数は高々 \(d\) 個なので、数え上げの議論から \(p-1\) を割り切るどの位数の元も存在します。

左の図は \(g\) のべきを順に結び、各指数を円の内側に書きます。原始根はすべての単数を通る多角形を描きます。""",
 [('Order','位数',r"\operatorname{ord}_n(g)=\min\{k\ge1:\ g^k\equiv1\}"),
  ('Primitive root','原始根',r"g\text{ primitive}\iff\operatorname{ord}_n(g)=\varphi(n)"),
  ('Discrete logarithm','離散対数',r"\begin{aligned}\log_g(xy)\equiv{}&\log_g x\\&{}+\log_g y\pmod{\varphi(n)}\end{aligned}")],
 r"Modulo \(13\), the powers of \(2\) are \(1,2,4,8,3,6,12,11,9,5,10,7\), all twelve units, so \(2\) is a primitive root and \(\log_2 5=9\). By contrast \(\operatorname{ord}_{13}(3)=3\), since \(3^3=27\equiv1\). There are \(\varphi(12)=4\) primitive roots: \(2,6,7,11\).",
 r"\(13\) を法とすると \(2\) のべきは \(1,2,4,8,3,6,12,11,9,5,10,7\) で、12個の単数すべてを通るので \(2\) は原始根で、\(\log_2 5=9\) です。一方 \(3^3=27\equiv1\) なので \(\operatorname{ord}_{13}(3)=3\) です。原始根は \(\varphi(12)=4\) 個あり、\(2,6,7,11\) です。",
 r"Modulo \(8\) every unit squares to \(1\), so no primitive root exists, although \(\varphi(8)=4\). Computing discrete logarithms for large primes is believed hard, which protects Diffie–Hellman key exchange.",
 r"\(8\) を法とすると、\(\varphi(8)=4\) なのにどの単数も2乗すると \(1\) になるので、原始根はありません。大きな素数に対する離散対数の計算は難しいと考えられており、これがディフィー・ヘルマン鍵共有を守っています。",
 r'How can you test whether \(g\) is a primitive root of a prime \(p\) without listing all its powers?',r'すべてのべきを書き出さずに、\(g\) が素数 \(p\) の原始根かどうかを判定するにはどうしますか？',
 r"Check that \(g^{(p-1)/q}\not\equiv1\) for every prime \(q\) dividing \(p-1\); the order divides \(p-1\), and if it were a proper divisor it would divide one of the \((p-1)/q\).",r"\(p-1\) を割り切るすべての素数 \(q\) について \(g^{(p-1)/q}\not\equiv1\) を確かめます。位数は \(p-1\) を割り切り、真の約数ならどれかの \((p-1)/q\) を割り切るからです。",
 [p('n',r'Modulus \(n\)',r'法 \(n\)',3,50,1,13),p('g',r'Base \(g\)',r'底 \(g\)',1,49,1,2)])])

add_expansion('graph-theory','Graph theory: routes, trees, and networks','グラフ理論：経路・木・ネットワーク',r"""A graph is a set of vertices joined by edges, the simplest structure that can hold a network: roads between towns, bonds between atoms, links between web pages, or which worker can do which job. Graph theory began in 1736, when Euler showed that no walk through Königsberg crosses each of its seven bridges exactly once, by counting the bridges at each piece of land: a walk using every edge once exists only when at most two vertices have odd degree.

Many of the central questions are about routes and structure. Shortest paths are found by Dijkstra's algorithm, which settles vertices in order of distance; a minimum spanning tree, the cheapest way to connect everything, is found greedily because of the cut property. A matching pairs vertices along edges, and Hall's theorem says exactly when every worker can be given a job.

A graph is planar if it can be drawn without crossings; if it is also connected, Euler's formula \(V-E+F=2\) holds, which forces \(E\le3V-6\) once \(V\ge3\) and rules out \(K_5\) and \(K_{3,3}\), and by Kuratowski's theorem these two are the only obstructions. Coloring vertices so that neighbors differ models scheduling and maps, and the four color theorem says four colors always suffice for a planar graph. Centrality measures ask which vertices matter in a network.

The experiments run Dijkstra's and Kruskal's algorithms, compare centrality measures, trace Euler trails and Hamiltonian cycles, grow a maximum matching by augmenting paths, and flatten the Platonic solids into planar graphs and color them.""",r"""グラフとは頂点の集合を辺で結んだもので、ネットワークを表す最も簡単な構造です。町を結ぶ道路、原子の結合、ウェブページのリンク、どの作業者がどの仕事をできるか、などを表します。グラフ理論は1736年、ケーニヒスベルクの7つの橋をちょうど1回ずつ渡る散歩は存在しないことをオイラーが示したときに始まりました。オイラーは各陸地に架かる橋の数を数えました。すべての辺をちょうど1回ずつ通る道が存在するのは、奇数次の頂点が高々2個のときに限ります。

中心的な問題の多くは経路と構造に関するものです。最短経路はダイクストラ法で求められ、頂点を距離の順に確定していきます。すべてを最も安くつなぐ最小全域木は、カット性質があるので貪欲法で求められます。マッチングは辺に沿って頂点を組にするもので、ホールの定理はすべての作業者に仕事を割り当てられる条件を正確に述べます。

交差なしに描けるグラフを平面グラフといい、連結ならオイラーの公式 \(V-E+F=2\) が成り立ちます。ここから \(V\ge3\) のとき \(E\le3V-6\) が導かれ、\(K_5\) と \(K_{3,3}\) は平面的ではありません。クラトフスキーの定理によれば、障害はこの2つだけです。隣接する頂点が異なる色になるように塗る彩色は、時間割や地図のモデルで、四色定理によれば平面グラフは常に4色で塗れます。中心性の指標は、ネットワークの中でどの頂点が重要かを問います。

実験では、ダイクストラ法とクラスカル法を動かし、中心性の指標を比べ、オイラー路とハミルトン閉路をたどり、増加道で最大マッチングを育て、正多面体を平面グラフに押しつぶして彩色します。""",'foundations','Sets and elementary algorithms','集合と初歩的なアルゴリズム','Diestel · Graph Theory','https://diestel-graph-theory.com/',[
L('shortest','1. Shortest paths','1. 最短経路',
 r"""In a graph with nonnegative edge weights, the distance \(d(v)\) from a source \(S\) is the least total weight of a path from \(S\) to \(v\). Dijkstra's algorithm computes all of them at once. Every vertex carries a tentative label, \(0\) at the source and \(\infty\) elsewhere. At each step the unsettled vertex with the smallest label is settled, and its neighbors' labels are lowered wherever a path through it is shorter: \(d(w)\leftarrow\min(d(w),\,d(u)+w(u,w))\).

Try: Raise the traffic weight on the downtown roads, add the diagonal shortcut from \(A\) to \(F\), and click any node to see its route from \(S\). Press Play to watch the frontier grow one settled node at a time, in order of distance.

Settled labels never change again, because any other route to the settled vertex must leave the settled set through some frontier vertex whose label is already at least as large, and nonnegative weights can only add to it. The edges used to set the final labels form the shortest-path tree. With a binary heap the algorithm runs in time \(O((V+E)\log V)\).""",
 r"""辺の重みが非負のグラフで、始点 \(S\) から頂点 \(v\) までの距離 \(d(v)\) は、\(S\) から \(v\) への経路の重みの合計の最小値です。ダイクストラ法はこれらをすべて同時に求めます。各頂点は暫定ラベルをもち、始点では \(0\)、それ以外では \(\infty\) です。各ステップで、未確定の頂点のうちラベルが最小のものを確定し、それを経由した方が短ければ隣接頂点のラベルを \(d(w)\leftarrow\min(d(w),\,d(u)+w(u,w))\) と下げます。

試す：中心街の道路の混雑重みを上げたり、\(A\) から \(F\) への斜めの近道を加えたりして、任意のノードをクリックすると \(S\) からの経路が表示されます。再生すると、前線が距離の順に1ノードずつ広がる様子が見られます。

確定したラベルは二度と変わりません。確定した頂点への別経路は、必ずどこかの前線の頂点を通って確定集合から出ますが、そのラベルはすでに同じかそれ以上で、非負の重みは値を増やすだけだからです。最終ラベルを決めた辺は最短経路木をなします。2分ヒープを使うと計算時間は \(O((V+E)\log V)\) です。""",
 [('Source','始点',r"d(S)=0"),
  ('Shortest distance','最短距離',r"d(v)=\min_{(u,v)\in E}\{d(u)+w(u,v)\}"),
  ('Next vertex','次に確定する頂点',r"\text{settle }u=\arg\min_{\text{unsettled}}d")],
 r"With traffic weight \(1\) and no shortcut, the settling order begins \(S\ (0)\), \(B\ (3)\), \(A\ (4)\), and the distance from \(S\) to \(T\) is \(12\), reached by two different routes. With traffic weight \(2\) the downtown roads double and the best route avoids \(C\).",
 r"混雑重み \(1\) で近道がなければ、確定の順は \(S\ (0)\)、\(B\ (3)\)、\(A\ (4)\) で始まり、\(S\) から \(T\) への距離は \(12\) で、2通りの経路で達成されます。混雑重み \(2\) では中心街の道路の重みが倍になり、最良の経路は \(C\) を避けます。",
 r"With a negative edge weight, a settled label can later turn out too large, so Dijkstra's algorithm can return wrong distances; the Bellman–Ford algorithm handles negative weights.",
 r"負の辺重みがあると、確定したラベルが後で大きすぎたと分かることがあり、ダイクストラ法は誤った距離を返し得ます。負の重みにはベルマン・フォード法を使います。",
 'Why does the frontier stay optimal?','前線が最適であり続けるのはなぜですか？',
 r"Any other path to the settled node must leave the settled set through some frontier node, whose label is already at least as large, and nonnegative weights can only add to it.",r"確定したノードへの別経路は、必ずどこかの前線ノードを通って確定集合から出ます。そのラベルはすでに同じかそれ以上で、非負の重みは値を増やすだけだからです。",
 [['shortcut',r'Diagonal shortcut \(A\)–\(F\)',r'斜めの近道 \(A\)–\(F\)',0,1,1,0,[['Off','なし'],['On','あり']]],p('traffic','Downtown traffic weight','中心街の混雑重み',1,4,1,2)]),
L('spanning','2. Minimum spanning trees','2. 最小全域木',
 r"""A spanning tree of a connected graph is a set of edges that joins all \(|V|\) vertices without a cycle; it always has exactly \(|V|-1\) edges. Among all spanning trees, a minimum one has the least total weight, the cheapest way to connect every vertex, as in laying cable or pipe.

Try: Move the cut and check that its lightest crossing edge is in the tree, and change the weight of the candidate edge \(5\)–\(8\) to see when it enters.

Kruskal's algorithm builds one greedily: take the edges from lightest to heaviest and keep each one that does not close a cycle with the edges already kept. A union-find structure answers the cycle question almost instantly, so the cost is dominated by sorting the edges.

Why does greed work here? The cut property: split the vertices into two sides; the lightest edge crossing the cut belongs to some minimum spanning tree. If a minimum tree avoided it, adding it would close a cycle that crosses the cut a second time through an edge at least as heavy, and swapping the two gives a tree that is no heavier. Every edge Kruskal keeps is the lightest edge across the cut between its component and the rest.""",
 r"""連結グラフの全域木とは、\(|V|\) 個の頂点すべてを閉路なしに結ぶ辺の集合で、辺の数は必ずちょうど \(|V|-1\) です。全域木のうち重みの合計が最小のものが最小全域木で、ケーブルや配管を敷くときのように、すべての頂点を最も安くつなぐ方法です。

試す：カットを動かして、横断する最軽量の辺が木に含まれることを確かめ、候補の辺 \(5\)–\(8\) の重みを変えて、いつ木に入るかを見てください。

クラスカル法はこれを貪欲に作ります。辺を軽い順に取り、すでに残した辺と閉路を作らないものだけを残します。閉路の判定は素集合データ構造でほぼ瞬時にできるので、計算量は辺の整列で決まります。

なぜ貪欲法でうまくいくのでしょうか。カット性質があるからです。頂点を2つの側に分けると、カットを横切る最軽量の辺は、ある最小全域木に含まれます。それを含まない最小木に加えると、カットをもう一度横切る閉路ができ、その辺は同じか重いものです。2本を交換しても木は重くなりません。クラスカル法が残す辺はどれも、その成分と残りの間のカットを横切る最軽量の辺です。""",
 [('Number of edges','辺の数',r"|T|=|V|-1"),
  ('Least total weight','最小の総重み',r"w(T)=\sum_{e\in T}w(e)=\min_{S\text{ spanning}}w(S)")],
 r"Every spanning tree on these ten vertices has nine edges. With the candidate weight \(4\), Kruskal keeps the two edges of weight \(2\), the three of weight \(3\) and all four of weight \(4\), the candidate among them. That makes nine edges and total weight \(2\cdot2+3\cdot3+4\cdot4=29\); every heavier edge would close a cycle.",
 r"この10頂点の全域木は、どれも9本の辺をもちます。候補の重みが \(4\) のとき、クラスカル法は重み \(2\) の2本、重み \(3\) の3本、そして候補を含む重み \(4\) の4本すべてを残します。これで9本、重みの合計は \(2\cdot2+3\cdot3+4\cdot4=29\) で、それより重い辺はどれも閉路を作ります。",
 r"Every spanning tree connects all vertices without cycles, but the tree path between two vertices need not be a shortest route: minimum spanning trees and shortest-path trees answer different questions.",
 r"全域木は全頂点を閉路なく結びますが、木の中の2頂点間の経路が最短経路とは限りません。最小全域木と最短経路木は別の問題に答えるものです。",
 'Why does the lightest crossing edge belong to some minimum spanning tree?','最軽量の横断辺がある最小全域木に属するのはなぜですか？',
 r"If a minimum tree avoided it, adding it would close a cycle that crosses the cut again through a heavier or equal edge; swapping the two gives a tree that is no heavier.",r"それを含まない最小木に加えると、カットをもう一度横切る閉路ができ、その辺は同じか重いものです。2本を交換しても木は重くならないためです。",
 [p('cut','Cut position','カット位置',1,4,1,3),p('w',r'Candidate edge \(5\)–\(8\) weight',r'候補の辺 \(5\)–\(8\) の重み',1,9,1,4)]),
L('centrality','3. Centrality and influence','3. 中心性と影響力',
 r"""Which vertex of a network matters most? There is no single answer, and centrality measures formalize different ones.

Try: Choose which measure sets the node size; the bars compare all three measures on the drawn graph, each scaled so that its largest value is \(1\).

Degree centrality counts direct neighbors, normalized by the \(n-1\) possible: it rewards hubs. Closeness centrality is the reciprocal of the average distance to everyone else, \((n-1)/\sum_u d(u,v)\): it rewards vertices from which everything is near. Betweenness centrality counts, for every pair of other vertices \(s,t\), the fraction \(\sigma_{st}(v)/\sigma_{st}\) of their shortest paths that pass through \(v\): it rewards brokers and bottlenecks, vertices whose removal would lengthen many routes. Brandes's algorithm computes betweenness for all vertices with one breadth-first search per source.

In the network here, two groups are joined through the bridge node \(X\). Add leaves to node \(C\) to raise its degree, and add direct links between the groups to give paths that avoid \(X\). Watch how the leaders under the three measures can be three different vertices.""",
 r"""ネットワークで最も重要な頂点はどれでしょうか。答えは1つではなく、中心性の指標はそれぞれ異なる答えを形式化します。

試す：どの指標でノードの大きさを決めるかを選べます。棒グラフは描かれたグラフ上の3つの指標を、それぞれの最大値が \(1\) になるように揃えて比較します。

次数中心性は直接の隣接頂点の数を、可能な \(n-1\) で割ったもので、ハブを評価します。近接中心性は他のすべての頂点までの平均距離の逆数 \((n-1)/\sum_u d(u,v)\) で、どこへでも近い頂点を評価します。媒介中心性は、他の頂点の組 \(s,t\) ごとに、最短経路のうち \(v\) を通るものの割合 \(\sigma_{st}(v)/\sigma_{st}\) を足したもので、仲介者やボトルネック、つまり取り除くと多くの経路が長くなる頂点を評価します。ブランデスのアルゴリズムは、始点ごとに1回の幅優先探索ですべての頂点の媒介中心性を計算します。

ここのネットワークでは、2つの群が橋のノード \(X\) を通してつながっています。ノード \(C\) に葉を加えて次数を上げ、群の間に直接のリンクを加えて \(X\) を通らない経路を作ってください。3つの指標の首位が3つの異なる頂点になり得ることに注目してください。""",
 [('Degree','次数中心性',r"C_D(v)=\frac{\deg v}{n-1}"),
  ('Closeness','近接中心性',r"C_C(v)=\frac{n-1}{\sum_u d(u,v)}"),
  ('Betweenness','媒介中心性',r"C_B(v)=\sum_{s\ne v\ne t}\frac{\sigma_{st}(v)}{\sigma_{st}}")],
 r"At the default settings, the bridge \(X\) has degree \(4\), fewer than the hub \(C\) with its leaves, yet the highest betweenness, since every shortest path between the two groups passes through it. Adding three direct links between the groups lowers its betweenness sharply.",
 r"初期設定では、橋 \(X\) の次数は \(4\) で葉をもつハブ \(C\) より小さいものの、2つの群の間のすべての最短経路が通るため媒介中心性は最大です。群の間に直接のリンクを3本加えると、その媒介中心性は大きく下がります。",
 r"Centrality is a model choice, not a universal ranking: each measure answers a different question about flow in the network, and none is correct for every purpose.",
 r"中心性はモデルの選択であり、普遍的な順位ではありません。それぞれの指標はネットワーク上の流れについて異なる問いに答えるもので、どの目的にも正しい指標はありません。",
 'Which measure rewards many direct neighbors?','多くの直接の隣人を評価する指標はどれですか？',
 r"Degree centrality counts immediate neighbors; betweenness instead rewards vertices that lie on many shortest paths, which a bridge can do with few neighbors.",r"次数中心性は直接の隣人を数えます。媒介中心性は多くの最短経路上にある頂点を評価し、橋は少ない隣人でもそうなり得ます。",
 [p('hub',r'Leaves on node \(C\)',r'ノード \(C\) の葉の数',0,4,1,2),p('bridge','Extra links between the groups','群の間の追加リンク',0,3,1,0),['measure','Node size shows','ノードの大きさ',0,2,1,2,[['Degree','次数'],['Closeness','近接'],['Betweenness','媒介']]]]),
L('gt-euler-hamilton','4. Euler trails and Hamiltonian cycles','4. オイラー路とハミルトン閉路',
 r"""An Euler trail uses every edge exactly once; a Hamiltonian cycle visits every vertex exactly once and returns. The two sound alike and are utterly different. Euler settled the first in 1736.

Try: Choose a graph, add the extra edge, and press Play to trace the Euler trail.

Each time a trail passes through a vertex it uses two of its edges, one in and one out, so every vertex except the two ends must have even degree. Conversely, in a connected graph whose vertices all have even degree, an Euler circuit exists, and Hierholzer's algorithm builds it: walk until you are stuck, which can only happen back at the start, then splice in detours from vertices with unused edges.

With exactly two odd vertices, an Euler trail runs from one to the other. Since the degrees add up to \(2|E|\), the number of odd vertices is always even. The Königsberg graph has four odd vertices, so no walk crosses each bridge once; adding one bridge leaves two and makes a trail possible.

Hamiltonian cycles have no such test: deciding whether one exists is NP-complete, and the Petersen graph, though highly symmetric, has none.""",
 r"""オイラー路はすべての辺をちょうど1回ずつ使い、ハミルトン閉路はすべての頂点をちょうど1回ずつ訪れて戻ります。2つは似て聞こえますが、まったく別物です。前者は1736年にオイラーが解決しました。

試す：グラフを選び、追加の辺を加え、再生を押してオイラー路をたどってください。

道が頂点を通過するたびに、入る辺と出る辺の2本を使うので、両端以外の頂点はすべて偶数次でなければなりません。逆に、すべての頂点が偶数次の連結グラフにはオイラー回路が存在し、ヒールホルツァーのアルゴリズムがそれを作ります。行き詰まるまで歩くと、行き詰まるのは出発点に戻ったときだけです。そこで未使用の辺をもつ頂点から回り道を差し込みます。

奇頂点がちょうど2個なら、一方から他方へのオイラー路があります。次数の和は \(2|E|\) なので、奇頂点の数は常に偶数です。ケーニヒスベルクのグラフには奇頂点が4個あるので、どの橋もちょうど1回渡る散歩はありません。橋を1本加えると奇頂点は2個になり、道が可能になります。

ハミルトン閉路にはこのような判定法がありません。存在の判定は NP 完全で、ピーターセングラフは対称性が高いのにハミルトン閉路をもちません。""",
 [('Sum of the degrees','次数の和',r"\sum_{v}\deg v=2|E|"),
  ('Closed trail','閉じた路',r"\begin{aligned}&\text{Euler circuit}\\&\quad\iff\text{connected and every }\deg v\text{ even}\end{aligned}"),
  ('Open or closed trail','一般の路',r"\begin{aligned}&\text{Euler trail}\\&\quad\iff\#\{v:\deg v\text{ odd}\}\in\{0,2\}\end{aligned}")],
 r"In Königsberg the island \(I\) has five bridges and the banks \(N\), \(S\) and the east island \(E\) have three each: four odd vertices, so no trail. A new bridge from \(N\) to \(S\) gives degrees \(4,4,5,3\), and a trail must run from \(I\) to \(E\), using all eight bridges. The house graph has odd vertices \(1\) and \(2\), and the drawing in one stroke must start at one of them.",
 r"ケーニヒスベルクでは島 \(I\) に5本の橋があり、岸 \(N\)、\(S\) と東の島 \(E\) にはそれぞれ3本あります。奇頂点が4個なので道はありません。\(N\) から \(S\) に新しい橋を架けると次数は \(4,4,5,3\) になり、道は \(I\) から \(E\) へ8本の橋すべてを通ります。家のグラフの奇頂点は \(1\) と \(2\) で、一筆書きはそのどちらかから始めなければなりません。",
 r"Euler's criterion needs the graph to be connected (apart from isolated vertices). A graph can have a Hamiltonian cycle and no Euler trail, or the reverse.",
 r"オイラーの判定には、グラフが（孤立点を除いて）連結であることが必要です。ハミルトン閉路があってオイラー路がないグラフも、その逆のグラフもあります。",
 'Why must the number of odd vertices be even?','奇頂点の数が偶数でなければならないのはなぜですか？',
 r"Every edge has two ends, so the degrees add up to \(2|E|\), an even number; a sum of integers is even only if it has an even number of odd terms.",r"どの辺にも端が2つあるので、次数の和は偶数 \(2|E|\) です。整数の和が偶数になるのは、奇数の項が偶数個のときに限ります。",
 [['graph','Graph','グラフ',0,3,1,0,[['Königsberg','ケーニヒスベルク'],['House','家'],['Octahedron','正八面体'],['Petersen','ピーターセン']]],['extra','Extra edge','追加の辺',0,1,1,0,[['Off','なし'],['On','あり']]]]),
L('gt-matching-hall','5. Matchings and Hall\u2019s theorem','5. マッチングとホールの定理',
 r"""A matching is a set of edges no two of which share a vertex. In a bipartite graph of workers and jobs, a matching assigns jobs, at most one per worker and one worker per job. When can every worker be matched?

Try: Choose a preset, click edges to remove them, and press Play to augment.

An obvious obstruction is a set \(S\) of workers who between them can do fewer than \(|S|\) jobs: \(|N(S)|<|S|\). Hall's theorem (1935) says this is the only obstruction: if \(|N(S)|\ge|S|\) for every set \(S\) of workers, a matching covers them all.

The proof is constructive, through augmenting paths. Given a matching, an augmenting path starts at an unmatched worker, ends at an unmatched job, and alternates between unused and matched edges. Flipping it, using its unused edges and giving up its matched ones, enlarges the matching by one, and Berge proved that a matching is maximum exactly when no augmenting path exists. When the search from an unmatched worker fails, the workers it reached form a set \(S\) with \(|N(S)|=|S|-1\): a Hall violator.

The same search gives Kőnig's theorem: in a bipartite graph the largest matching equals the smallest set of vertices touching every edge.""",
 r"""マッチングとは、どの2本も頂点を共有しない辺の集合です。作業者と仕事の2部グラフでは、マッチングは仕事の割り当てで、作業者1人に仕事は高々1つ、仕事1つに作業者は高々1人です。すべての作業者をマッチングできるのはいつでしょうか。

試す：プリセットを選び、辺をクリックして取り除き、再生を押して増加させてください。

明らかな障害は、合わせても \(|S|\) 個より少ない仕事しかできない作業者の集合 \(S\)、つまり \(|N(S)|<|S|\) です。ホールの定理（1935年）は、これが唯一の障害であると述べます。作業者のどの集合 \(S\) についても \(|N(S)|\ge|S|\) なら、全員を覆うマッチングがあります。

証明は増加道を使った構成的なものです。マッチングに対する増加道とは、マッチングされていない作業者から始まり、マッチングされていない仕事で終わり、使われていない辺とマッチングの辺を交互にたどる道です。これを反転し、使われていない辺を使ってマッチングの辺を手放すと、マッチングは1本大きくなります。ベルジュは、増加道が存在しないときに限りマッチングが最大であることを証明しました。マッチングされていない作業者からの探索が失敗すると、到達した作業者は \(|N(S)|=|S|-1\) の集合 \(S\)、つまりホールの条件を破る集合をなします。

同じ探索からケーニヒの定理も得られます。2部グラフでは、最大マッチングの大きさは、すべての辺に触れる頂点の最小集合の大きさに等しくなります。""",
 [("Hall's condition",'ホールの条件',r"\begin{aligned}&\text{Hall: a matching covers every worker}\\&\quad\iff|N(S)|\ge|S|\ \text{for all }S\end{aligned}"),
  ('Largest matching, smallest cover','最大マッチングと最小被覆',r"\nu(G)=\tau(G)\ \text{(Kőnig)}")],
 r"In the third preset, workers \(W1,W2,W3\) can only do jobs \(J1\) and \(J2\): \(|S|=3>|N(S)|=2\), so at most two of them get jobs. The algorithm finds a matching of size \(5\), and the vertex cover \(\{J1,J2,W4,W5,W6\}\) of size \(5\) touches every edge, which proves that \(5\) is the maximum.",
 r"3番目のプリセットでは、作業者 \(W1,W2,W3\) は仕事 \(J1\) と \(J2\) しかできません。\(|S|=3>|N(S)|=2\) なので、仕事を得られるのは高々2人です。アルゴリズムは大きさ \(5\) のマッチングを見つけ、大きさ \(5\) の頂点被覆 \(\{J1,J2,W4,W5,W6\}\) がすべての辺に触れるので、\(5\) が最大であることがわかります。",
 r"A maximal matching, one that cannot be extended by adding an edge, need not be maximum; greedy choices can block better ones, which is why the algorithm must be allowed to reassign along augmenting paths.",
 r"辺を加えて大きくできない極大マッチングが、最大マッチングとは限りません。貪欲な選択がよりよい選択を妨げることがあるので、アルゴリズムは増加道に沿って割り当てを変更できなければなりません。",
 r'Why does flipping an augmenting path enlarge the matching?',r'増加道を反転するとマッチングが大きくなるのはなぜですか？',
 r"The path has one more unused edge than matched edges, because it starts and ends with unused edges, and its two ends were unmatched, so the flipped set is still a matching, one edge larger.",r"道は使われていない辺で始まり終わるので、使われていない辺がマッチングの辺より1本多く、両端はマッチングされていなかったので、反転した集合もマッチングで、1本大きくなるからです。",
 [['preset','Graph','グラフ',0,2,1,0,[['Perfect','完全'],['Long paths','長い道'],['Hall fails','条件不成立']]]]),
L('gt-planar-polyhedra','6. Planar graphs: polyhedra, Euler\u2019s formula and four colors','6. 平面グラフ：多面体、オイラーの公式、四色',
 r"""The vertices and edges of a convex polyhedron form a graph that can be drawn in the plane without crossings: look at the solid from just outside one face, and the others appear nested inside it. Such planar graphs obey Euler's formula \(V-E+F=2\), where \(F\) counts the faces including the outer one.

Try: Slide to flatten the solid, and reorder the greedy coloring.

Every face has at least three edges and every edge borders two faces, so \(3F\le2E\), and the formula gives \(E\le3V-6\). The complete graph \(K_5\) has \(10>9\) edges, so it is not planar, and a similar count with faces of length four rules out \(K_{3,3}\). Kuratowski's theorem (1930) says that a graph is planar exactly when it contains no subdivision of either.

Tutte showed how to draw any polyhedral graph: fix one face as a convex outer polygon and put every other vertex at the average of its neighbors; the result has straight edges and no crossings. Coloring the vertices so that neighbors differ: the greedy rule uses at most \(\Delta+1\) colors, Brooks's theorem improves this to \(\Delta\) unless the graph is complete or an odd cycle, and the four color theorem (Appel and Haken, 1976) says that every planar graph needs at most four.""",
 r"""凸多面体の頂点と辺は、交差なしで平面に描けるグラフをなします。1つの面のすぐ外側から立体を見ると、ほかの面はその内側に入れ子になって見えます。このような平面グラフはオイラーの公式 \(V-E+F=2\) を満たします。\(F\) は外側の面も含めた面の数です。

試す：スライダーで立体を平らにし、貪欲法の順序を変えてみてください。

どの面にも辺が3本以上あり、どの辺も2つの面に接するので \(3F\le2E\) で、公式から \(E\le3V-6\) が得られます。完全グラフ \(K_5\) は辺が \(10>9\) 本なので平面的でなく、長さ4の面で同様に数えると \(K_{3,3}\) も除外されます。クラトフスキーの定理（1930年）によれば、グラフが平面的であるのは、そのどちらの細分も含まないときに限ります。

タットは多面体のグラフを描く方法を示しました。1つの面を凸な外側の多角形に固定し、ほかの頂点をすべて隣接頂点の平均の位置に置くと、辺はまっすぐで交差のない描画になります。隣接する頂点が異なる色になるように塗る彩色では、貪欲法は高々 \(\Delta+1\) 色を使います。ブルックスの定理は、完全グラフと奇数長の閉路を除いてこれを \(\Delta\) に改良し、四色定理（アッペルとハーケン、1976年）は、どの平面グラフも高々4色で塗れることを述べます。""",
 [("Euler's formula",'オイラーの公式',r"V-E+F=2"),
  ('Bound on the edges','辺の数の上限',r"3F\le2E\ \Rightarrow\ E\le3V-6"),
  ('Number of colors','色の数',r"\begin{aligned}\chi(G)&\le\Delta+1\\\chi&\le\Delta\ \text{(Brooks)}\\\chi_{\text{planar}}&\le4\end{aligned}")],
 r"The icosahedron has \(V=12\), \(E=30\), \(F=20\): \(12-30+20=2\), and \(E=30=3\cdot12-6\), the most a planar graph on twelve vertices can have, since all its faces are triangles. Every vertex has degree \(5\), so greedy coloring may use up to \(6\) colors, Brooks allows \(5\), and in fact \(4\) suffice and are needed.",
 r"正二十面体は \(V=12\)、\(E=30\)、\(F=20\) で、\(12-30+20=2\) です。また \(E=30=3\cdot12-6\) で、面がすべて三角形なので、12頂点の平面グラフがもてる最大の辺数です。どの頂点も次数 \(5\) なので、貪欲法は最大 \(6\) 色を使うことがあり、ブルックスの定理は \(5\) 色を保証しますが、実際には \(4\) 色で足り、かつ \(4\) 色が必要です。",
 r"The four color theorem is about vertices of planar graphs, equivalently regions of a map that share a border; its proof relies on a computer check of many configurations, later simplified and formally verified.",
 r"四色定理は平面グラフの頂点、言い換えれば境界を共有する地図の領域についての定理です。その証明は多数の配置の計算機による検証に依存しており、後に簡略化され、形式的にも検証されました。",
 r'Why can no planar graph have more than \(3V-6\) edges?',r'平面グラフの辺が \(3V-6\) 本を超えられないのはなぜですか？',
 r"Each face is bounded by at least three edges and each edge borders at most two faces, so \(3F\le2E\); substituting \(F=2-V+E\) from Euler's formula gives \(E\le3V-6\).",r"どの面も3本以上の辺で囲まれ、どの辺も高々2つの面に接するので \(3F\le2E\) です。オイラーの公式から \(F=2-V+E\) を代入すると \(E\le3V-6\) が得られます。",
 [['solid','Solid','立体',0,4,1,4,[['Tetrahedron','正四面体'],['Cube','立方体'],['Octahedron','正八面体'],['Dodecahedron','正十二面体'],['Icosahedron','正二十面体']]],p('flat','Flatten','平らにする',0,1,.05,0),p('order','Greedy order (shuffle)','貪欲法の順序（並べ替え）',0,9,1,0)])])

add_expansion('partial-differential-equations','Partial differential equations: fields in motion','偏微分方程式：動く場',r"""A partial differential equation relates the rates of change of a quantity in several variables at once, typically time and space, and most of physics is written in them. Three equations set the pattern.

The heat equation \(u_t=\kappa\nabla^2u\) describes diffusion: it smooths, forgets fine detail first, and obeys a maximum principle. The wave equation \(u_{tt}=c^2\nabla^2u\) carries signals at a finite speed along characteristics and conserves energy. Laplace's equation \(\nabla^2u=0\) describes equilibrium: its solutions are averages of their neighbors and are fixed entirely by their boundary values. These are the parabolic, hyperbolic and elliptic types, told apart for second-order equations by a discriminant just as conics are, and the type decides which data make a problem well posed.

Linear equations on simple domains are solved by separation of variables: the solution is a superposition of modes, sines on an interval and Bessel functions on a disc, each evolving on its own, with coefficients fixed by a Fourier series. Energy estimates and maximum principles then prove that the solutions are unique.

The experiments follow a heat pulse as a surface in space and time, reflect a pulse on a string with d'Alembert's formula, relax a potential between two electrodes, trace characteristics across the three types, build a cooling profile from Fourier modes, and strike a drum to see its Bessel modes.""",r"""偏微分方程式は、ある量の複数の変数（典型的には時間と空間）についての変化率を同時に結びつける方程式で、物理学の大部分はこれで書かれています。手本となる方程式が3つあります。

熱方程式 \(u_t=\kappa\nabla^2u\) は拡散を表し、形をなめらかにし、細かい構造から先に忘れ、最大値原理に従います。波動方程式 \(u_{tt}=c^2\nabla^2u\) は信号を特性線に沿って有限の速さで運び、エネルギーを保存します。ラプラス方程式 \(\nabla^2u=0\) は平衡を表し、その解は隣接点の平均で、境界値だけで完全に決まります。これらは放物型・双曲型・楕円型で、2階の方程式では2次曲線と同じように判別式で区別され、どんなデータを与えれば問題が適切になるかは型が決めます。

単純な領域上の線形方程式は変数分離で解けます。解はモードの重ね合わせで、区間上では正弦関数、円板上ではベッセル関数となり、各モードは独立に時間発展し、係数はフーリエ級数で決まります。そしてエネルギー評価と最大値原理によって解の一意性が証明されます。

ここでの実験では、熱のパルスを時空の曲面として追い、ダランベールの公式で弦の上のパルスを反射させ、2つの電極の間の電位を緩和法で求め、3つの型にわたって特性線をたどり、フーリエモードから冷えていく温度分布を組み立て、太鼓をたたいてベッセルモードを見ます。""",'analysis','Calculus and vectors','微積分とベクトル','MIT OpenCourseWare · Partial Differential Equations','https://ocw.mit.edu/courses/18-155-differential-analysis-fall-2013/',[
L('heat','1. Heat diffusion','1. 熱拡散',
 r"""Heat flows from hot to cold at a rate proportional to the temperature gradient, which is Fourier's law, and conservation of energy turns that into the heat equation \(\partial_tu=\kappa\,\partial_{xx}u\): the temperature rises where the graph curves upward, where the neighbors are warmer on average, and falls where it curves downward.

Try: Press Play or move the time slider, and watch the sharp warm spot collapse while the broad one lingers.

A rod of length \(10\) starts with two warm spots, one sharp and one broad. The equation is solved by finite differences, and the whole history \(u(x,t)\) is drawn as a surface over position and time. Turn it to see the sharp peak collapse almost at once while the broad one lingers: a feature of width \(w\) decays on the time scale \(w^2/\kappa\), so fine detail is smoothed away first. The time slider, or Play, moves the blue slice, which the graph beside it shows as the temperature along the rod at that moment.

Two theorems can be seen here. The maximum principle says that the largest value of \(u\) over the rod and a time interval is reached at the start or at the ends, never in the interior, so no new hot spot can appear. And with insulated ends the total \(\int u\,dx\) is conserved and the rod tends to its mean temperature, while ends held at \(0\) let the heat drain away.""",
 r"""熱は温度勾配に比例する速さで高温から低温へ流れます。これがフーリエの法則で、エネルギー保存と合わせると熱方程式 \(\partial_tu=\kappa\,\partial_{xx}u\) になります。グラフが上に曲がっている所、つまり隣接点が平均して温かい所では温度が上がり、下に曲がっている所では下がります。

試す：再生を押すか時間スライダーを動かし、鋭い暖かい部分がすぐに崩れ、幅の広い部分が残る様子を見てください。

長さ \(10\) の棒は、はじめ鋭い暖かい部分と幅の広い暖かい部分をもちます。方程式を差分法で解き、全経過 \(u(x,t)\) を位置と時間の上の曲面として描いています。曲面を回すと、鋭い山がすぐに崩れ、幅の広い山が長く残る様子が見えます。幅 \(w\) の構造は時間尺度 \(w^2/\kappa\) で減衰するので、細かい構造から先に消えます。時間スライダー（または再生）で青い切り口が動き、隣のグラフはその時刻の棒に沿った温度を示します。

ここでは2つの定理が見えます。最大値原理によれば、棒とある時間区間にわたる \(u\) の最大値は、はじめの時刻か両端でとられ、内部ではとられません。新しい熱い点は現れないのです。そして断熱端では総量 \(\int u\,dx\) が保存され、棒は平均温度に近づきますが、\(0\) に保った端からは熱が逃げていきます。""",
 [('Heat equation','熱方程式',r"\partial_tu=\kappa\,\partial_{xx}u"),
  ('One time step','一時間ステップ',r"u_i^{n+1}=u_i^n+r\,(u_{i-1}^n-2u_i^n+u_{i+1}^n)"),
  ('Step ratio','刻み幅の比',r"r=\frac{\kappa\Delta t}{\Delta x^2}")],
 r"A Gaussian spot of width \(\sigma\) stays Gaussian and spreads to width \(\sqrt{\sigma^2+2\kappa t}\). With \(\sigma=0.35\) and \(\kappa=0.04\) its width doubles when \(2\kappa t=3\sigma^2\), at \(t\approx4.6\), and its peak has then fallen to half.",
 r"幅 \(\sigma\) のガウス型の熱い点はガウス型のまま、幅 \(\sqrt{\sigma^2+2\kappa t}\) に広がります。\(\sigma=0.35\)、\(\kappa=0.04\) では \(2\kappa t=3\sigma^2\)、つまり \(t\approx4.6\) で幅が2倍になり、そのとき山の高さは半分になっています。",
 r"This explicit scheme is stable only when \(r=\kappa\Delta t/\Delta x^2\le\tfrac12\); the time step here is chosen so that \(r=0.4\).",
 r"この陽的差分法は \(r=\kappa\Delta t/\Delta x^2\le\tfrac12\) のときだけ安定です。ここでは \(r=0.4\) となるように時間刻みを選んでいます。",
 'Why does the sharp peak fall faster than the broad one?','鋭い山が幅の広い山より速く下がるのはなぜですか？',
 r"Its curvature \(u_{xx}\) is much larger, and \(u_t=\kappa u_{xx}\): a feature of width \(w\) decays on the time scale \(w^2/\kappa\).",r"曲率 \(u_{xx}\) がずっと大きく、\(u_t=\kappa u_{xx}\) だからです。幅 \(w\) の構造は時間尺度 \(w^2/\kappa\) で減衰します。",
 [p('time',r'Time \(t\)',r'時間 \(t\)',0,40,1,12),p('kappa',r'Diffusivity \(\kappa\)',r'拡散係数 \(\kappa\)',.01,.1,.01,.04),['bc','Ends','端の条件',0,1,1,0,[['Insulated','断熱'],[r'Held at \(0\)',r'\(0\) に固定']]]]),
L('wave','2. Wave equation','2. 波動方程式',
 r"""A string under tension \(T\) with mass \(\rho\) per unit length obeys the wave equation \(\partial_{tt}u=c^2\partial_{xx}u\) with \(c=\sqrt{T/\rho}\). Its general solution is d'Alembert's, \(u=F(x-ct)+G(x+ct)\): a shape moving right plus a shape moving left, because the operator factors as \((\partial_t-c\,\partial_x)(\partial_t+c\,\partial_x)\). Releasing a shape \(f\) from rest gives \(F=G=\tfrac12f\), so the pulse splits in two.

Try: Scrub the time or press Play, change the speed, and switch the ends.

Here a string of length \(10\) is plucked near one end. The formula stays valid at the ends if \(f\) is extended beyond the string: oddly about a fixed end, so that the end stays at \(0\) and the reflected pulse comes back upside down, and evenly about a free end, so that the slope there vanishes and the pulse returns the same way up. The space–time picture shows the pulses zigzagging along the characteristics \(x\pm ct=\text{const}\), the only lines along which information travels.

The readout gives the energy \(E=\tfrac12\int(u_t^2+c^2u_x^2)\,dx\), which is the same at every time. That conservation law proves uniqueness: the difference of two solutions with the same initial and boundary data starts with zero energy, keeps zero energy, and so vanishes.""",
 r"""張力 \(T\)、単位長さあたりの質量 \(\rho\) の弦は、\(c=\sqrt{T/\rho}\) として波動方程式 \(\partial_{tt}u=c^2\partial_{xx}u\) に従います。その一般解はダランベールの公式 \(u=F(x-ct)+G(x+ct)\) で、右へ進む形と左へ進む形の和です。作用素が \((\partial_t-c\,\partial_x)(\partial_t+c\,\partial_x)\) と因数分解されるからです。形 \(f\) を静かに放すと \(F=G=\tfrac12f\) となり、パルスは2つに分かれます。

試す：時間を動かすか再生を押し、波速を変え、端の条件を切り替えてください。

ここでは長さ \(10\) の弦を一端の近くではじきます。\(f\) を弦の外へ延長すれば、公式は端でも成り立ちます。固定端については奇関数的に延長するので、端は \(0\) のままで反射パルスは上下反転して戻ります。自由端については偶関数的に延長するので、端での傾きが \(0\) になり、パルスは同じ向きで戻ります。時空図では、パルスが特性線 \(x\pm ct=\text{一定}\) に沿ってジグザグに進む様子が見えます。情報が伝わるのはこの線に沿ってだけです。

読み取り欄のエネルギー \(E=\tfrac12\int(u_t^2+c^2u_x^2)\,dx\) はどの時刻でも同じです。この保存則から一意性が証明できます。同じ初期データと境界データをもつ2つの解の差はエネルギー \(0\) から始まり、ずっとエネルギー \(0\) のままなので、\(0\) になるのです。""",
 [('Wave equation','波動方程式',r"\partial_{tt}u=c^2\partial_{xx}u"),
  ('String released from rest','静かに放した弦',r"u(x,t)=\tfrac12\bigl[f(x-ct)+f(x+ct)\bigr]"),
  ('Conservation of energy','エネルギー保存',r"\frac{d}{dt}\,\frac12\int(u_t^2+c^2u_x^2)\,dx=0")],
 r"With \(c=1\) and \(L=10\) a pulse needs \(L/c=10\) to cross the string. A fixed end reverses the sign of the reflected displacement, and after \(2L/c=20\) both halves have reflected once from each end and the string is back in its starting shape.",
 r"\(c=1\)、\(L=10\) では、パルスが弦を渡るのに \(L/c=10\) かかります。固定端では反射した変位の符号が反転し、\(2L/c=20\) の後には両方の半分がそれぞれの端で1回ずつ反射して、弦は最初の形に戻ります。",
 r"\(F\) is the initial shape extended beyond the string, oddly about a fixed end and evenly about a free end. The model ignores damping and the stretching of the string at large amplitude.",
 r"\(F\) は初期形状を弦の外へ延長したもので、固定端では奇関数的に、自由端では偶関数的に延長します。モデルは減衰と、振幅が大きいときの弦の伸びを無視しています。",
 'What controls the wave speed?','波の速さを決めるものは何ですか？',
 r"The tension and the mass per unit length: \(c=\sqrt{T/\rho}\). A tighter or lighter string carries waves faster.",r"張力と単位長さあたりの質量で、\(c=\sqrt{T/\rho}\) です。張りが強いか軽い弦ほど波は速く伝わります。",
 [p('time',r'Time \(t\)',r'時間 \(t\)',0,30,1,4),p('c',r'Wave speed \(c\)',r'波速 \(c\)',.5,2,.1,1),['ends','Ends','端の条件',0,1,1,0,[['Fixed','固定端'],['Free','自由端']]]]),
L('laplace','3. Potential fields','3. ポテンシャル場',
 r"""Two small electrodes sit inside a grounded box. Everywhere else the potential satisfies Laplace's equation \(\nabla^2V=0\), the steady state of the heat equation and the equation of electrostatics in empty space.

Try: Drag them and set their potentials.

It is computed on a grid by relaxation: every value is replaced, again and again, by the average of its four neighbors until nothing changes, which is the discrete form of the mean value property, \(V\) at a point equals its average over any circle around that point that encloses no electrode or wall.

The solution is drawn as a sheet whose height is \(V\): pinned to \(0\) at the walls, pushed up or down at the electrodes, and with no bumps or dips of its own in between. That is the maximum principle again, and it gives uniqueness: two solutions with the same boundary values differ by a harmonic function that is \(0\) on the boundary, so its maximum and minimum are both \(0\).

Equipotentials are drawn every \(0.1\), and field lines follow \(\mathbf E=-\nabla V\) from the electrodes, running straight downhill and crossing the equipotentials at right angles. Laplace's equation is elliptic: it has no characteristics, every point feels every boundary value at once, and the solution is smooth inside even where the boundary data have corners.""",
 r"""接地された箱の中に小さな電極が2つあります。それ以外の場所では電位はラプラス方程式 \(\nabla^2V=0\) を満たします。これは熱方程式の定常状態であり、真空中の静電場の方程式でもあります。

試す：電極をドラッグし、電位を設定してください。

格子上で緩和法により計算しています。各値を隣接4点の平均で何度も置き換え、何も変わらなくなるまで続けます。これは平均値の性質、つまり点での \(V\) は電極も壁も囲まないかぎり、その点を中心とするどの円の上での平均にも等しいという性質の離散版です。

解は高さが \(V\) の膜として描いています。壁で \(0\) に留められ、電極で押し上げられたり押し下げられたりし、その間に自分自身の山や谷はありません。これもまた最大値原理で、一意性を与えます。同じ境界値をもつ2つの解の差は境界で \(0\) の調和関数なので、その最大値も最小値も \(0\) です。

等電位線は \(0.1\) ごとに描き、電気力線は電極から \(\mathbf E=-\nabla V\) に沿ってまっすぐ坂を下り、等電位線と直交します。ラプラス方程式は楕円型です。特性線をもたず、どの点もすべての境界値を同時に感じ、境界データに角があっても内部の解はなめらかです。""",
 [("Laplace's equation",'ラプラス方程式',r"\nabla^2V=\partial_{xx}V+\partial_{yy}V=0"),
  ('Mean value property','平均値の性質',r"V(p)=\frac1{2\pi r}\oint_{|q-p|=r}V\,ds"),
  ('Electric field','電場',r"\mathbf E=-\nabla V")],
 r"Field lines cross equipotentials at right angles, and with both electrodes positive the potential between them has a saddle, not a dip. At the marked grid point \(P\) the value equals the mean of its four neighbors to four decimals.",
 r"電気力線は等電位線と直交します。両方の電極が正なら、その間の電位は谷ではなく鞍点になります。印を付けた格子点 \(P\) では、値は隣接4点の平均と小数第4位まで一致します。",
 r"The solution is computed on an \(81\times61\) grid with the walls held at \(V=0\); the electrodes are small discs held at fixed potential.",
 r"解は壁を \(V=0\) に保った \(81\times61\) の格子で計算しています。電極は一定の電位に保たれた小さな円板です。",
 'Where is the field strongest?','電場が最も強いのはどこですか？',
 r"Where the equipotentials are packed most closely, since \(|\mathbf E|=|\nabla V|\) is the steepness of the sheet.",r"等電位線が最も密な場所です。\(|\mathbf E|=|\nabla V|\) は膜の傾きの大きさだからです。",
 [p('left',r'Potential of electrode \(A\)',r'電極 \(A\) の電位',-1,1,.1,1),p('right',r'Potential of electrode \(B\)',r'電極 \(B\) の電位',-1,1,.1,-1)]),
L('pde-characteristics','4. Characteristics and the type of an equation','4. 特性線と方程式の型',
 r"""The simplest partial differential equation is the transport equation \(u_t+\lambda u_x=0\). Along any line \(x-\lambda t=\text{const}\) the rate of change of \(u\) is \(u_t+\lambda u_x=0\), so \(u\) is constant there, and the solution is the initial profile carried at speed \(\lambda\): \(u=f(x-\lambda t)\). Those lines are the characteristics.

Try: Drag the point in the \((B,C)\) plane across the parabola \(C=B^2/4\) and watch the two families of characteristics merge and then disappear.

A second-order equation \(u_{tt}+Bu_{tx}+Cu_{xx}=0\) with constant coefficients has solutions \(f(x-\lambda t)\) too, exactly when \(\lambda^2-B\lambda+C=0\). The discriminant \(\Delta=B^2-4C\) sorts these equations into three types, just as it sorts conics. If \(\Delta>0\) the equation is hyperbolic: there are two real speeds \(\lambda_\pm\), the operator factors into two transport operators, and a bump released from rest splits into two pieces that ride the two families of characteristics, as for the wave equation \((B,C)=(0,-1)\). If \(\Delta=0\) the equation is parabolic, with a single family; the heat equation is the standard parabolic example.

If \(\Delta<0\) the equation is elliptic, like Laplace's \((0,1)\): there are no real characteristics, and prescribing \(u\) and \(u_t\) at \(t=0\) is ill-posed. Hadamard's example shows why: the data \(\varepsilon\cos kx\) produce a solution that grows like \(\varepsilon e^{k\beta t}\) with \(\beta=\tfrac12\sqrt{-\Delta}\), so arbitrarily small data give arbitrarily large solutions.""",
 r"""最も簡単な偏微分方程式は輸送方程式 \(u_t+\lambda u_x=0\) です。直線 \(x-\lambda t=\text{一定}\) に沿った \(u\) の変化率は \(u_t+\lambda u_x=0\) なので、\(u\) はその上で一定で、解は初期分布を速さ \(\lambda\) で運んだもの \(u=f(x-\lambda t)\) です。この直線が特性線です。

試す：\((B,C)\) 平面の点を放物線 \(C=B^2/4\) を横切るようにドラッグし、2つの特性線の族が1つにまとまり、やがて消える様子を見てください。

定数係数の2階の方程式 \(u_{tt}+Bu_{tx}+Cu_{xx}=0\) も、\(\lambda^2-B\lambda+C=0\) のときちょうど解 \(f(x-\lambda t)\) をもちます。判別式 \(\Delta=B^2-4C\) は、2次曲線を分類するのと同じように、これらの方程式を3つの型に分けます。\(\Delta>0\) なら双曲型です。実数の速さ \(\lambda_\pm\) が2つあり、作用素は2つの輸送作用素に因数分解され、静かに放した山は2つに分かれて2つの特性線の族に乗って進みます。波動方程式 \((B,C)=(0,-1)\) がその例です。\(\Delta=0\) なら放物型で、特性線の族は1つだけです。熱方程式が放物型の標準的な例です。

\(\Delta<0\) なら楕円型で、ラプラス方程式 \((0,1)\) がその例です。実の特性線はなく、\(t=0\) で \(u\) と \(u_t\) を与える問題は非適切になります。アダマールの例がその理由を示します。データ \(\varepsilon\cos kx\) から、\(\beta=\tfrac12\sqrt{-\Delta}\) として \(\varepsilon e^{k\beta t}\) のように増大する解が生じるので、いくらでも小さなデータからいくらでも大きな解が生まれます。""",
 [('Transport equation','輸送方程式',r"u_t+\lambda u_x=0\ \Rightarrow\ u=f(x-\lambda t)"),
  ('Second-order equation','2階の方程式',r"\begin{aligned}&u_{tt}+Bu_{tx}+Cu_{xx}=0:\\&\quad\lambda^2-B\lambda+C=0\end{aligned}"),
  ('Discriminant','判別式',r"\Delta=B^2-4C")],
 r"For \(B=1\) and \(C=-2\), \(\lambda^2-\lambda-2=(\lambda-2)(\lambda+1)\), so \(\lambda_+=2\), \(\lambda_-=-1\), and the equation is hyperbolic with \(\Delta=9\). A bump \(f\) released from rest becomes \(u=\tfrac13f(x-2t)+\tfrac23f(x+t)\): the slower piece carries more of it.",
 r"\(B=1\)、\(C=-2\) では \(\lambda^2-\lambda-2=(\lambda-2)(\lambda+1)\) なので \(\lambda_+=2\)、\(\lambda_-=-1\) で、方程式は \(\Delta=9\) の双曲型です。静かに放した山 \(f\) は \(u=\tfrac13f(x-2t)+\tfrac23f(x+t)\) になり、遅い方の部分がより多くを運びます。",
 r"The coefficient of \(u_{tt}\) is fixed at \(1\). With variable coefficients the type can change from point to point, as for the Tricomi equation \(yu_{xx}+u_{yy}=0\). In the elliptic case the figure shows Hadamard's growing solution for \(k=3\) and \(\varepsilon=0.01\) instead of a bump.",
 r"\(u_{tt}\) の係数は \(1\) に固定しています。係数が変化する場合は、トリコミ方程式 \(yu_{xx}+u_{yy}=0\) のように型が点ごとに変わりえます。楕円型の場合、図は山の代わりに \(k=3\)、\(\varepsilon=0.01\) のアダマールの増大解を示します。",
 'Why is the initial value problem for an elliptic equation ill-posed?','楕円型方程式の初期値問題が非適切なのはなぜですか？',
 r"The data \(\varepsilon\cos kx\) give a solution of size about \(\varepsilon e^{k\beta t}\). Taking \(\varepsilon=1/k\) and letting \(k\to\infty\), the data shrink to \(0\) while the solution at any \(t>0\) blows up, so the solution does not depend continuously on the data.",r"データ \(\varepsilon\cos kx\) からおよそ \(\varepsilon e^{k\beta t}\) の大きさの解が生じます。\(\varepsilon=1/k\) として \(k\to\infty\) とすると、データは \(0\) に縮むのに、どの \(t>0\) でも解は発散するので、解はデータに連続的に依存しません。",
 [p('B',r'Coefficient \(B\)',r'係数 \(B\)',-3,3,.1,0),p('C',r'Coefficient \(C\)',r'係数 \(C\)',-4,3,.1,-1)]),
L('pde-fourier','5. Separation of variables and Fourier series','5. 変数分離とフーリエ級数',
 r"""On a rod \(0\le x\le\pi\) with both ends held at \(0\), look for solutions of \(u_t=u_{xx}\) of the form \(X(x)T(t)\). Substituting gives \(T'/T=X''/X\), a function of \(t\) equal to a function of \(x\), so both are the same constant \(-\lambda\).

Try: Add modes at \(t=0\) to build the pulse, then let time run and watch the high modes die first.

The boundary conditions allow only \(X_n=\sin nx\) with \(\lambda=n^2\), and then \(T_n=e^{-n^2t}\): each mode decays at its own rate, the \(n\)th one \(n^2\) times faster than the first. A general solution is a superposition, \(u=\sum b_ne^{-n^2t}\sin nx\), and because the modes are orthogonal the initial temperature fixes the coefficients through its Fourier sine series, \(b_n=\tfrac2\pi\int_0^\pi f(x)\sin nx\,dx\).

The left panel draws the sum of the first \(N\) modes at time \(t\) over the initial profile, and the right panel shows each coefficient and how much of it survives. At \(t=0\) a square pulse needs many modes, and its partial sums overshoot by about 9% of the jump at each edge, the Gibbs phenomenon; a moment later the high modes have died and a few terms suffice.

Two facts hold for every solution, and the readout tracks them. The maximum principle: \(\max u\) never exceeds its initial value. And the energy \(E(t)=\int_0^\pi u^2\,dx\) decreases, because \(E'=-2\int_0^\pi u_x^2\,dx\le0\); so two solutions with the same initial and boundary data, whose difference starts with energy \(0\), agree for all time.""",
 r"""両端を \(0\) に保った棒 \(0\le x\le\pi\) で、\(u_t=u_{xx}\) の解を \(X(x)T(t)\) の形で探します。代入すると \(T'/T=X''/X\) となり、\(t\) の関数が \(x\) の関数に等しいので、両方とも同じ定数 \(-\lambda\) です。

試す：\(t=0\) でモードを加えてパルスを作り、次に時間を進めて、高いモードから先に消える様子を見てください。

境界条件が許すのは \(\lambda=n^2\) の \(X_n=\sin nx\) だけで、そのとき \(T_n=e^{-n^2t}\) です。各モードはそれぞれの速さで減衰し、第 \(n\) モードは第1モードの \(n^2\) 倍速く減衰します。一般の解は重ね合わせ \(u=\sum b_ne^{-n^2t}\sin nx\) で、モードは直交するので、初期温度がそのフーリエ正弦級数 \(b_n=\tfrac2\pi\int_0^\pi f(x)\sin nx\,dx\) を通じて係数を決めます。

左の図は時刻 \(t\) での最初の \(N\) 個のモードの和を初期分布に重ねて描き、右の図は各係数と、そのうちどれだけが残っているかを示します。\(t=0\) では矩形パルスに多くのモードが必要で、部分和は各端で跳びの約9%だけ行き過ぎます。ギブズ現象です。少し時間が経つと高いモードは消え、数項で足りるようになります。

すべての解で成り立つ事実が2つあり、読み取り欄がそれを追います。最大値原理：\(\max u\) は初期値を超えません。そしてエネルギー \(E(t)=\int_0^\pi u^2\,dx\) は減少します。\(E'=-2\int_0^\pi u_x^2\,dx\le0\) だからです。したがって同じ初期データと境界データをもつ2つの解は、差のエネルギーが \(0\) から始まるので、いつまでも一致します。""",
 [('Solution','解',r"u(x,t)=\sum_{n\ge1}b_ne^{-n^2t}\sin nx"),
  ('Fourier coefficients','フーリエ係数',r"b_n=\frac2\pi\int_0^\pi f(x)\sin nx\,dx"),
  ('Energy','エネルギー',r"E(t)=\frac\pi2\sum_{n\ge1}b_n^2e^{-2n^2t}")],
 r"For the tent of height \(1\) peaked at \(\pi/2\), \(b_n=\frac{8}{\pi^2n^2}\sin\frac{n\pi}2\), so \(b_1=0.811\), \(b_2=0\) and \(b_3=-0.090\). By \(t=0.5\) the third mode has been damped by \(e^{-4.5}\approx0.011\) and the first only by \(e^{-0.5}\approx0.61\), so \(u\approx0.49\sin x\) to within \(0.001\).",
 r"高さ \(1\) で \(\pi/2\) に頂点をもつ三角形では \(b_n=\frac{8}{\pi^2n^2}\sin\frac{n\pi}2\) なので、\(b_1=0.811\)、\(b_2=0\)、\(b_3=-0.090\) です。\(t=0.5\) までに第3モードは \(e^{-4.5}\approx0.011\) 倍に、第1モードは \(e^{-0.5}\approx0.61\) 倍にしかなっていないので、誤差 \(0.001\) 以内で \(u\approx0.49\sin x\) です。",
 r"The series converges in mean square for any initial profile of finite energy, and uniformly once \(t>0\). At \(t=0\) the partial sums of a discontinuous profile cannot converge uniformly.",
 r"級数は有限なエネルギーをもつどんな初期分布についても2乗平均で収束し、\(t>0\) になれば一様に収束します。\(t=0\) では、不連続な分布の部分和は一様には収束できません。",
 'Why do the high modes vanish first?','高いモードが先に消えるのはなぜですか？',
 r"The \(n\)th mode decays like \(e^{-n^2t}\): its curvature is \(n^2\) times larger, so heat flows out of its peaks \(n^2\) times faster.",r"第 \(n\) モードは \(e^{-n^2t}\) のように減衰します。曲率が \(n^2\) 倍大きいので、山から熱が \(n^2\) 倍速く流れ出るからです。",
 [['shape','Initial temperature','初期温度',0,2,1,0,[['Square pulse','矩形パルス'],['Tent','三角形'],['Parabola','放物線']]],p('N',r'Modes \(N\)',r'モード数 \(N\)',1,40,1,9),p('time',r'Time \(t\)',r'時間 \(t\)',0,1,.01,0)]),
L('pde-drum','6. A vibrating drum and Bessel modes','6. 振動する太鼓とベッセルモード',
 r"""A drumhead is a membrane stretched over a circle of radius \(a\) and clamped at the rim. Small vibrations obey the two-dimensional wave equation \(u_{tt}=c^2\nabla^2u\), where \(c^2\) is the tension per unit length divided by the mass per unit area.

Try: Drag the gold probe over the drumhead to read the amplitude anywhere; on a nodal line the membrane stays still.

In polar coordinates, separating \(u=R(r)\cos(m\theta)\cos(\omega t)\) gives Bessel's equation for the radial part, \(r^2R''+rR'+(k^2r^2-m^2)R=0\) with \(k=\omega/c\), whose solution that stays finite at the center is \(J_m(kr)\). The clamped rim requires \(J_m(ka)=0\), so \(k\) must be \(j_{mn}/a\), where \(j_{mn}\) is the \(n\)th zero of \(J_m\). The mode \((m,n)\) has \(m\) nodal diameters and \(n-1\) nodal circles inside the rim, lines that never move, and it vibrates at the frequency \(f_{mn}=j_{mn}c/(2\pi a)\).

A string's overtones are whole-number multiples of its fundamental, but a drum's are spaced irregularly, \(f_{11}/f_{01}=1.593\), \(f_{21}/f_{01}=2.136\), \(f_{02}/f_{01}=2.295\), which is why a struck membrane gives a less definite pitch than a plucked string. The drum in the scene vibrates in the chosen mode, with the displacement exaggerated, and the panels beside it plot the radial profile \(J_m(j_{mn}r/a)\) and the spectrum of the first modes.""",
 r"""太鼓の皮は半径 \(a\) の円に張られ、縁で固定された膜です。小さな振動は2次元の波動方程式 \(u_{tt}=c^2\nabla^2u\) に従います。ここで \(c^2\) は単位長さあたりの張力を単位面積あたりの質量で割ったものです。

試す：金色の探針を皮の上でドラッグすると、どこでも振幅が読めます。節線の上では膜は静止しています。

極座標で \(u=R(r)\cos(m\theta)\cos(\omega t)\) と変数分離すると、動径部分について \(k=\omega/c\) としてベッセルの方程式 \(r^2R''+rR'+(k^2r^2-m^2)R=0\) が得られ、中心で有限にとどまる解は \(J_m(kr)\) です。縁で固定されているので \(J_m(ka)=0\) が必要で、\(J_m\) の \(n\) 番目の零点を \(j_{mn}\) とすると \(k=j_{mn}/a\) でなければなりません。モード \((m,n)\) は縁の内側に \(m\) 本の節直径と \(n-1\) 個の節円をもち、これらの線は動きません。振動数は \(f_{mn}=j_{mn}c/(2\pi a)\) です。

弦の倍音は基本振動数の整数倍ですが、太鼓の倍音は \(f_{11}/f_{01}=1.593\)、\(f_{21}/f_{01}=2.136\)、\(f_{02}/f_{01}=2.295\) と不規則に並びます。たたいた膜の音程が、はじいた弦ほどはっきりしないのはこのためです。場面の太鼓は選んだモードで振動し、変位は誇張しています。隣の図は動径方向の形 \(J_m(j_{mn}r/a)\) と最初のいくつかのモードのスペクトルを描きます。""",
 [('Wave equation','波動方程式',r"u_{tt}=c^2\nabla^2u"),
  ('Mode of vibration','振動モード',r"u_{mn}=J_m\Big(\frac{j_{mn}r}{a}\Big)\cos m\theta\,\cos\omega_{mn}t"),
  ('Angular frequency','角振動数',r"\omega_{mn}=\frac{j_{mn}c}{a}")],
 r"The fundamental \((0,1)\) has \(j_{01}=2.405\). For a membrane of radius \(a=0.18\) m with \(c=100\) m/s, \(f_{01}=\frac{2.405\cdot100}{2\pi\cdot0.18}\approx213\) Hz, and the mode \((1,1)\), with one nodal diameter, sounds at \(1.593\times213\approx339\) Hz.",
 r"基本モード \((0,1)\) は \(j_{01}=2.405\) です。半径 \(a=0.18\) m、\(c=100\) m/s の膜では \(f_{01}=\frac{2.405\cdot100}{2\pi\cdot0.18}\approx213\) Hz で、節直径を1本もつモード \((1,1)\) は \(1.593\times213\approx339\) Hz で鳴ります。",
 r"The membrane is ideal: no stiffness, no air loading and no damping. In timpani the air in the kettle shifts these ratios toward whole numbers. The displacement is exaggerated for visibility, and every mode with \(m\ge1\) comes as a pair, \(\cos m\theta\) and \(\sin m\theta\).",
 r"膜は理想化しています。曲げ剛性、空気の負荷、減衰はありません。ティンパニでは釜の中の空気がこれらの比を整数に近づけます。変位は見やすさのため誇張しています。\(m\ge1\) のモードはどれも \(\cos m\theta\) と \(\sin m\theta\) の対で現れます。",
 'Why does a drum not sound a clear pitch the way a string does?','太鼓が弦のようにはっきりした音程で鳴らないのはなぜですか？',
 r"Its frequencies are proportional to the Bessel zeros \(j_{mn}\), which are not whole-number multiples of \(j_{01}\), so the overtones do not line up into a harmonic series.",r"振動数がベッセル関数の零点 \(j_{mn}\) に比例し、それが \(j_{01}\) の整数倍ではないので、倍音が調和級数に並ばないからです。",
 [p('m',r'Nodal diameters \(m\)',r'節直径の数 \(m\)',0,4,1,1),p('n',r'Radial index \(n\)',r'動径方向の番号 \(n\)',1,3,1,2)])])

add_expansion('information-theory','Information theory: uncertainty and codes','情報理論：不確実性と符号',r"""Information theory, founded by Claude Shannon in 1948, measures information by the uncertainty it removes. An outcome of probability \(p\) carries a surprise of \(-\log_2 p\) bits, and the entropy \(H(X)=-\sum_xp(x)\log_2p(x)\) is the average surprise of a source: the number of yes-or-no questions needed, on average, to pin down its output.

Two theorems give these quantities an operational meaning. The source-coding theorem says that a source can be compressed to \(H\) bits per symbol and no further, and Huffman's algorithm builds the best prefix code for any finite source, with codeword lengths that obey the Kraft inequality \(\sum2^{-\ell_i}\le1\). The channel-coding theorem says that a noisy channel can carry information reliably at any rate below its capacity \(C=\max I(X;Y)\), where the mutual information \(I(X;Y)=H(Y)-H(Y\mid X)\) is the uncertainty about the input that the output removes.

The Kullback–Leibler divergence \(D(P\,\|\,Q)\) measures the price of believing \(Q\) when the truth is \(P\); it is never negative, and that fact, Gibbs' inequality, is the concavity of entropy seen from above.

The experiments measure the entropy of a coin, send bits through a symmetric channel, compare distributions by divergence, build Huffman codes and watch block coding approach the entropy, compute the capacity of asymmetric channels with the Blahut–Arimoto algorithm, and look at entropy as a dome over the probability simplex with its tangent planes.""",r"""情報理論は1948年にクロード・シャノンが創始した分野で、情報を、それが取り除く不確実性によって測ります。確率 \(p\) の結果は \(-\log_2 p\) ビットの驚きを運び、エントロピー \(H(X)=-\sum_xp(x)\log_2p(x)\) は情報源の平均の驚き、つまり出力を特定するのに平均して必要な「はい・いいえ」の質問の数です。

2つの定理がこれらの量に操作的な意味を与えます。情報源符号化定理は、情報源を1記号あたり \(H\) ビットまで圧縮でき、それ以上は圧縮できないことを述べます。ハフマンのアルゴリズムは任意の有限な情報源に対して最良の語頭符号を作り、その符号語の長さはクラフトの不等式 \(\sum2^{-\ell_i}\le1\) を満たします。通信路符号化定理は、雑音のある通信路でも容量 \(C=\max I(X;Y)\) 未満のどんなレートでも確実に情報を送れることを述べます。ここで相互情報量 \(I(X;Y)=H(Y)-H(Y\mid X)\) は、出力が取り除く入力についての不確実性です。

カルバック・ライブラー・ダイバージェンス \(D(P\,\|\,Q)\) は、真の分布が \(P\) なのに \(Q\) を信じる代償を測ります。これは決して負にならず、この事実（ギブスの不等式）はエントロピーの凹性を上から見たものです。

ここでの実験では、コインのエントロピーを測り、対称通信路にビットを通し、ダイバージェンスで分布を比べ、ハフマン符号を作ってブロック符号化がエントロピーに近づく様子を見て、ブラフト・有本法で非対称な通信路の容量を計算し、確率単体の上のドームとしてのエントロピーとその接平面を眺めます。""",'applications','Probability and logarithms','確率と対数','Cover and Thomas · Elements of Information Theory','https://web.stanford.edu/~montanar/TEACHING/Stat316/Cover_Thomas.pdf',[
L('entropy','1. Entropy','1. エントロピー',
 r"""A binary source emits 1 with probability \(p\) and 0 with probability \(1-p\). An outcome of probability \(p\) carries the surprise \(-\log_2 p\) bits: a certain event carries none, a fair coin flip carries one bit, and halving a probability adds one bit. The entropy is the average surprise, weighted by how often each outcome happens.

Try: Drag the point along the curve on the right and watch the two blocks on the left change width and height.

In the left panel each outcome is a block whose width is its probability and whose height is its surprise, so each block's area is that outcome's contribution and the total shaded area is \(H\). The dashed line at height \(H\) is the average surprise. As \(p\) moves toward 0 the block for 1 becomes very tall but very thin, and its area shrinks: a rare outcome is shocking but seldom happens.

The right panel plots the binary entropy function \(H(p)\); drag the point along it. It is symmetric about \(p=\tfrac12\), where it reaches its maximum of one bit, and it falls to zero at both ends, where the output is certain. The curve is concave, with infinite slope at the ends: the first departure from certainty is the most informative. Entropy measures uncertainty in a distribution, not meaning, and it is the shortest average description of the source that any code can achieve.""",
 r"""二値情報源は 1 を確率 \(p\)、0 を確率 \(1-p\) で出します。確率 \(p\) の結果は \(-\log_2 p\) ビットの驚きを運びます。確実な事象は驚きが 0、公平なコイン投げは1ビットで、確率が半分になるごとに1ビット増えます。エントロピーは、各結果の起こりやすさで重みづけした驚きの平均です。

試す：右の曲線に沿って点をドラッグし、左の二つのブロックの幅と高さが変わる様子を見てください。

左図では各結果をブロックで表し、幅が確率、高さが驚きなので、各ブロックの面積がその結果の寄与で、網掛けの総面積が \(H\) です。高さ \(H\) の破線が平均の驚きです。\(p\) を 0 に近づけると 1 のブロックは非常に高く細くなり、面積は縮みます。まれな結果は衝撃的ですが、めったに起こりません。

右図は二値エントロピー関数 \(H(p)\) で、曲線に沿って点をドラッグできます。\(p=\tfrac12\) について対称で、そこで最大値の1ビットに達し、出力が確実になる両端で 0 に落ちます。曲線は凹で、両端での傾きは無限大です。確実さから最初に外れることが最も多くの情報をもたらします。エントロピーは意味ではなく分布の不確実性を測り、どんな符号でも達成できる情報源の最短の平均記述長です。""",
 [('Entropy','エントロピー',r"H(X)=-\sum_xp(x)\log_2p(x)"),
  ('Binary source','二値情報源',r"\begin{aligned}H(p)&=-p\log_2p\\&\quad{}-(1-p)\log_2(1-p)\end{aligned}")],
 r"For \(p=0.9\): \(H=0.9\log_2\tfrac1{0.9}+0.1\log_2 10\) \(\approx0.9\cdot0.152+0.1\cdot3.322\) \(\approx0.469\) bits. A source that says 1 nine times out of ten carries less than half a bit per symbol, so a long output can be compressed to under half its length.",
 r"\(p=0.9\) では \(H=0.9\log_2\tfrac1{0.9}+0.1\log_2 10\) \(\approx0.9\cdot0.152+0.1\cdot3.322\) \(\approx0.469\) ビットです。10回に9回 1 を出す情報源は1記号あたり半ビット未満しか運ばないので、長い出力は半分以下の長さに圧縮できます。",
 r"Entropy measures uncertainty in a distribution, not the meaning or value of a message, and it describes long runs of independent symbols; one short message can be shorter or longer than its entropy.",
 r"エントロピーはメッセージの意味や価値ではなく分布の不確実性を測り、独立な記号の長い列を記述するものです。短いメッセージ1つは、エントロピーより短くも長くもなり得ます。",
 r'When is binary entropy maximal?',r'二値エントロピーが最大になるのはいつですか？',
 r"At \(p=\tfrac12\), where both outcomes are equally likely and \(H=1\) bit.",r"\(p=\tfrac12\) のときで、両方の結果が同じ確からしさになり \(H=1\) ビットです。",
 [p('p',r'Probability of one \(p\)',r'1の確率 \(p\)',.01,.99,.01,.5)]),
L('channel','2. A noisy channel','2. 雑音のある通信路',
 r"""The binary symmetric channel flips each bit independently with probability \(f\). The left panel shows the channel as a diagram, with arrow widths proportional to the transition probabilities, and 32 bits sent through it; flipped bits are drawn in orange.

Try: Drag the point on the right and find the input probability at which the gold gap is widest.

How much does the received bit \(Y\) tell us about the sent bit \(X\)? The output has uncertainty \(H(Y)\), but part of it is pure noise: even if we knew \(X\), the flip would still leave \(H(Y\mid X)=H(f)\) bits of doubt. The rest, the mutual information \(I(X;Y)=H(Y)-H(Y\mid X)\), is the uncertainty about the input that the output removes.

In the right panel the blue curve is \(H(Y)\) as a function of the input probability \(P(X=1)\), the orange line is the noise floor \(H(f)\), and the gold gap between them is \(I(X;Y)\). Drag the point: the gap is widest at a uniform input, where \(H(Y)=1\), and that maximum is the capacity \(C=1-H(f)\).

Shannon's channel-coding theorem gives it an operational meaning: with long enough codes, information can be sent at any rate below \(C\) with an error probability as small as we like, and at no rate above it. At \(f=\tfrac12\) the output is independent of the input and the capacity is zero.""",
 r"""二値対称通信路は、各ビットを独立に確率 \(f\) で反転させます。左図は通信路の図で、矢印の太さは遷移確率に比例します。その下に、通信路を通した32ビットを示し、反転したビットをオレンジで示します。

試す：右の点をドラッグし、金色の差が最も大きくなる入力確率を探してください。

受信ビット \(Y\) は送信ビット \(X\) について何を教えてくれるでしょうか。出力の不確実性は \(H(Y)\) ですが、その一部は純粋な雑音です。たとえ \(X\) がわかっていても、反転のせいで \(H(Y\mid X)=H(f)\) ビットの疑いが残ります。残りの相互情報量 \(I(X;Y)=H(Y)-H(Y\mid X)\) が、出力が取り除く入力についての不確実性です。

右図の青い曲線は入力確率 \(P(X=1)\) の関数としての \(H(Y)\)、オレンジの線は雑音の下限 \(H(f)\) で、その間の金色の差が \(I(X;Y)\) です。点をドラッグしてください。差は \(H(Y)=1\) となる一様な入力で最も大きく、その最大値が容量 \(C=1-H(f)\) です。

シャノンの通信路符号化定理がこれに操作的な意味を与えます。十分長い符号を使えば、\(C\) 未満のどんなレートでも誤り確率をいくらでも小さくして情報を送れ、\(C\) を超えるレートでは送れません。\(f=\tfrac12\) では出力は入力から独立になり、容量は 0 です。""",
 [('Mutual information','相互情報量',r"I(X;Y)=H(Y)-H(Y\mid X)"),
  ('Capacity','容量',r"C=\max_{P_X}I(X;Y)=1-H(f)")],
 r"At \(f=0.1\): \(H(0.1)=0.1\log_2 10+0.9\log_2\tfrac{1}{0.9}\approx0.469\), so \(C=1-0.469=0.531\) bits per use. A code of rate \(0.5\) can therefore be made as reliable as we like, even though one bit in ten is flipped.",
 r"\(f=0.1\) では \(H(0.1)=0.1\log_2 10+0.9\log_2\tfrac{1}{0.9}\approx0.469\) なので \(C=1-0.469=0.531\) ビット／回です。したがって、10ビットに1ビットが反転しても、レート \(0.5\) の符号はいくらでも確実にできます。",
 r"Capacity is an asymptotic coding limit over long blocks, not the success rate of one short message, and the theorem says such codes exist without saying they are easy to decode.",
 r"容量は長いブロックについての漸近的な符号化限界で、短いメッセージ1つの成功率ではありません。また定理はそのような符号の存在を述べるだけで、復号が容易だとは言っていません。",
 r'What happens at a flip probability of one half?',r'反転確率が1/2だとどうなりますか？',
 r"The output is independent of the input, so \(H(Y\mid X)=H(Y)=1\) and the mutual information and the capacity are zero.",r"出力は入力から独立になるので \(H(Y\mid X)=H(Y)=1\) となり、相互情報量も容量も 0 です。",
 [p('noise',r'Flip probability \(f\)',r'反転確率 \(f\)',0,.5,.01,.1),p('input',r'Input probability \(P(X=1)\)',r'入力確率 \(P(X=1)\)',.01,.99,.01,.5)]),
L('kl','3. Divergence','3. ダイバージェンス',
 r"""Suppose outcomes really follow \(P\), but we believe a model \(Q\) and build our code for it. The Kullback–Leibler divergence \(D(P\,\|\,Q)=\sum_xP(x)\log_2\frac{P(x)}{Q(x)}\) is the number of extra bits per symbol this mistake costs: the code for \(Q\) spends \(-\log_2Q(x)\) bits on outcome \(x\), the ideal code spends \(-\log_2P(x)\), and \(D\) is the average difference.

Try: Drag the point on the right and check that both divergences vanish only where \(q=p\).

The left panel compares an observed two-outcome distribution \(P\) (solid) with a model \(Q\) (dashed) and writes each term of the sum below its pair of bars. One term can be negative, where the model overestimates the outcome, yet the total is never negative: this is Gibbs' inequality, \(D(P\,\|\,Q)\ge0\), with equality only when \(Q=P\).

The right panel plots \(D(P\,\|\,Q)\) and the reverse \(D(Q\,\|\,P)\) as the model probability \(q\) moves; drag the point. Both vanish at \(q=p\) and nowhere else, but they differ elsewhere, so the divergence is not symmetric and is not a distance. It grows without bound as \(q\to0\) or \(q\to1\) while \(p\) stays inside: a model that rules out an outcome that actually happens pays an unbounded price. The cross-entropy \(H(P,Q)=H(P)+D(P\,\|\,Q)\) in the readout is the average code length actually spent.""",
 r"""結果が実際には \(P\) に従うのに、モデル \(Q\) を信じてそれに合わせた符号を作ったとします。カルバック・ライブラー・ダイバージェンス \(D(P\,\|\,Q)=\sum_xP(x)\log_2\frac{P(x)}{Q(x)}\) は、この誤りが1記号あたりに余分にかかるビット数です。\(Q\) 用の符号は結果 \(x\) に \(-\log_2Q(x)\) ビットを使い、理想の符号は \(-\log_2P(x)\) ビットを使うので、\(D\) はその差の平均です。

試す：右の点をドラッグし、二つのダイバージェンスが \(q=p\) でだけ \(0\) になることを確かめてください。

左図は観測した2つの結果の分布 \(P\)（実線）とモデル \(Q\)（破線）を比べ、和の各項を棒の組の下に書いています。モデルが結果を過大評価している項は負になり得ますが、合計は決して負になりません。これがギブスの不等式 \(D(P\,\|\,Q)\ge0\) で、等号は \(Q=P\) のときだけ成り立ちます。

右図はモデル確率 \(q\) を動かしたときの \(D(P\,\|\,Q)\) と逆向きの \(D(Q\,\|\,P)\) です。点をドラッグしてください。両方とも \(q=p\) でだけ 0 になりますが、それ以外では値が異なるので、ダイバージェンスは対称ではなく距離でもありません。\(p\) が内側にあるまま \(q\to0\) または \(q\to1\) とすると際限なく大きくなります。実際に起こる結果を排除するモデルは、際限のない代償を払います。読み取り欄の交差エントロピー \(H(P,Q)=H(P)+D(P\,\|\,Q)\) が、実際に費やす平均符号長です。""",
 [('Divergence','ダイバージェンス',r"D(P\,\|\,Q)=\sum_xP(x)\log_2\frac{P(x)}{Q(x)}\ \ge 0"),
  ('Cross-entropy','交差エントロピー',r"H(P,Q)=H(P)+D(P\,\|\,Q)")],
 r"For \(p=0.7\) and \(q=0.5\): \(D(P\,\|\,Q)=0.7\log_2 1.4+0.3\log_2 0.6\) \(\approx0.340-0.221=0.119\) bits. The second term is negative, but the sum is positive. The reverse is \(D(Q\,\|\,P)=0.5\log_2\tfrac{0.5}{0.7}+0.5\log_2\tfrac{0.5}{0.3}\) \(\approx0.126\) bits, a different number.",
 r"\(p=0.7\)、\(q=0.5\) では \(D(P\,\|\,Q)=0.7\log_2 1.4+0.3\log_2 0.6\) \(\approx0.340-0.221=0.119\) ビットです。第2項は負ですが和は正です。逆向きは \(D(Q\,\|\,P)=0.5\log_2\tfrac{0.5}{0.7}+0.5\log_2\tfrac{0.5}{0.3}\) \(\approx0.126\) ビットで、異なる値になります。",
 r"\(D\) is not symmetric and does not satisfy the triangle inequality, so it is not a metric, although it behaves like a squared distance for nearby distributions.",
 r"\(D\) は対称でなく三角不等式も満たさないので距離関数ではありませんが、近い分布どうしでは距離の2乗のようにふるまいます。",
 r'Why can a tiny \(Q(x)\) be costly?',r'\(Q(x)\) が小さいとコストが大きいのはなぜですか？',
 r"An event that occurs but is underestimated contributes \(P(x)\log_2\frac{P(x)}{Q(x)}\), which grows without bound as \(Q(x)\to0\).",r"起こる事象を過小評価すると、その項 \(P(x)\log_2\frac{P(x)}{Q(x)}\) は \(Q(x)\to0\) で際限なく大きくなるためです。",
 [p('p',r'Observed probability \(p\)',r'観測確率 \(p\)',.05,.95,.05,.7),p('q',r'Model probability \(q\)',r'モデル確率 \(q\)',.05,.95,.05,.5)]),
L('it-huffman','4. Huffman codes, the Kraft inequality and the source-coding theorem','4. ハフマン符号・クラフトの不等式・情報源符号化定理',
 r"""A prefix code assigns each letter a string of bits so that no codeword is the start of another; a stream of codewords can then be read without separators. The Kraft inequality says exactly which lengths are possible: a binary prefix code with lengths \(\ell_1,\dots,\ell_m\) exists if and only if \(\sum2^{-\ell_i}\le1\), because a codeword of length \(\ell\) claims the fraction \(2^{-\ell}\) of all infinite bit strings, those that begin with it.

Try: Raise the skew \(s\) and watch common letters get shorter codewords and rare letters longer ones.

Huffman's algorithm finds the prefix code with the smallest average length: repeatedly merge the two least probable letters or groups into one node, until a single tree remains. Here eight letters have probabilities \(p_i\propto i^{-s}\); raise the skew \(s\) and watch the tree grow lopsided, with short codewords for common letters and long ones for rare letters. The bars under the tree compare \(p_i\) with \(2^{-\ell_i}\): Huffman rounds each probability to a power of one half, and its lengths always fill the interval exactly.

The average length \(L_1\) lies between \(H\) and \(H+1\). Coding blocks of \(n\) letters at once spreads that one wasted bit over \(n\) letters, so \(H\le L_n/n<H+1/n\): this is Shannon's source-coding theorem, and the graph shows the Huffman rate squeezed down toward the entropy as \(n\) grows.""",
 r"""語頭符号は各文字にビット列を割り当て、どの符号語も他の符号語の先頭にならないようにしたものです。そうすれば符号語の列を区切りなしで読めます。クラフトの不等式は、どの長さが可能かを正確に述べます。長さ \(\ell_1,\dots,\ell_m\) の2進語頭符号が存在するのは \(\sum2^{-\ell_i}\le1\) のときに限ります。長さ \(\ell\) の符号語は、それで始まる無限ビット列全体、つまり全体の \(2^{-\ell}\) の割合を占めるからです。

試す：偏り \(s\) を大きくし、よく使う文字の符号語が短く、まれな文字の符号語が長くなる様子を見てください。

ハフマンのアルゴリズムは平均符号長が最小の語頭符号を見つけます。最も確率の小さい2つの文字またはグループを1つの節点に併合することを、木が1本になるまで繰り返します。ここでは8文字の確率が \(p_i\propto i^{-s}\) です。偏り \(s\) を大きくすると木が片寄って育ち、よく使う文字には短い符号語が、まれな文字には長い符号語が割り当てられます。木の下の帯は \(p_i\) と \(2^{-\ell_i}\) を比べます。ハフマン符号は各確率を 1/2 のべきに丸め、その長さは常に区間をちょうど埋めます。

平均符号長 \(L_1\) は \(H\) と \(H+1\) の間にあります。\(n\) 文字ずつまとめて符号化すると、無駄な1ビットが \(n\) 文字に分散されるので \(H\le L_n/n<H+1/n\) となります。これがシャノンの情報源符号化定理で、グラフは \(n\) とともにハフマン符号のレートがエントロピーへ押し下げられる様子を示します。""",
 [('Kraft inequality','クラフトの不等式',r"\sum_i2^{-\ell_i}\le1"),
  ('Source-coding theorem','情報源符号化定理',r"H\le\frac{L_n}{n}<H+\frac1n")],
 r"For probabilities \(0.4,0.2,0.2,0.1,0.1\), Huffman merges \(0.1+0.1=0.2\), then \(0.2+0.2=0.4\), then \(0.2+0.4=0.6\), then \(0.4+0.6=1\). One optimal set of lengths is \(1,3,3,3,3\) with \(L=0.4+3\cdot0.6=2.2\) bits, against \(H\approx2.122\) bits, and the Kraft sum is \(\tfrac12+4\cdot\tfrac18=1\).",
 r"確率 \(0.4,0.2,0.2,0.1,0.1\) では、ハフマン符号は \(0.1+0.1=0.2\)、次に \(0.2+0.2=0.4\)、次に \(0.2+0.4=0.6\)、最後に \(0.4+0.6=1\) と併合します。最適な長さの一例は \(1,3,3,3,3\) で \(L=0.4+3\cdot0.6=2.2\) ビット、エントロピーは \(H\approx2.122\) ビット、クラフトの和は \(\tfrac12+4\cdot\tfrac18=1\) です。",
 r"Ties in the merging can give different trees with the same average length. The theorem concerns independent letters with known probabilities; practical compressors also learn the probabilities and exploit dependence between letters.",
 r"併合で同点があると、平均符号長が同じ別の木ができることがあります。定理は確率が既知の独立な文字についてのものです。実用的な圧縮器は確率の学習や文字間の依存の利用も行います。",
 r'Why is the Kraft sum of a Huffman code exactly 1?',r'ハフマン符号のクラフトの和がちょうど 1 になるのはなぜですか？',
 r"Every internal node of the Huffman tree has two children, so the tree is full and its leaves split the unit interval completely; a code with a sum below 1 could shorten a codeword.",r"ハフマン木の内部節点はどれも子を2つもつので木は完全で、葉が単位区間を残らず分割します。和が 1 未満の符号なら、どれかの符号語を短くできます。",
 [p('skew',r'Skew \(s\)',r'偏り \(s\)',0,3,.05,1),p('block',r'Block length \(n\)',r'ブロック長 \(n\)',1,4,1,1)]),
L('it-capacity','5. Mutual information and capacity: asymmetric channels and Blahut–Arimoto','5. 相互情報量と容量：非対称な通信路とブラフト・有本法',
 r"""A general binary channel turns a sent 0 into a received 1 with probability \(a\), and a sent 1 into a 0 with probability \(b\). With \(a=b\) it is the symmetric channel of experiment 2; with \(a=0\) it is the Z channel, a model of an optical link where a pulse can be lost but never created.

Try: Drag the input point to climb the curve by hand, or press Run to watch the Blahut–Arimoto algorithm do it.

The information diagram under the channel shows the two entropies as overlapping bars: \(H(X)\) and \(H(Y)\) overlap in exactly \(I(X;Y)=H(X)+H(Y)-H(X,Y)\), and together they span the joint entropy. The mutual information is symmetric, and it is zero exactly when input and output are independent. The capacity \(C=\max_qI(X;Y)\) is the largest overlap any input distribution \(q=P(X=1)\) can achieve.

Because \(I\) is a concave function of \(q\), the curve on the right has a single peak, but for an asymmetric channel the peak is not at \(q=\tfrac12\): it is better to send more of the symbol that the channel protects. Starting from the uniform input, each step reweights the inputs by how much information each one currently delivers, and the lower and upper bounds in the readout squeeze the capacity between them.""",
 r"""一般の二値通信路は、送った 0 を確率 \(a\) で 1 として受け取らせ、送った 1 を確率 \(b\) で 0 にします。\(a=b\) なら実験2の対称通信路、\(a=0\) なら Z 通信路で、パルスが消えることはあっても生まれることはない光通信のモデルです。

試す：入力の点をドラッグして手で曲線を登るか、実行ボタンを押してブラフト・有本法が登る様子を見てください。

通信路の下の情報図は2つのエントロピーを重なり合う帯で表します。\(H(X)\) と \(H(Y)\) はちょうど \(I(X;Y)=H(X)+H(Y)-H(X,Y)\) だけ重なり、全体で同時エントロピーにわたります。相互情報量は対称で、入力と出力が独立なときに限り 0 です。容量 \(C=\max_qI(X;Y)\) は、入力分布 \(q=P(X=1)\) で達成できる最大の重なりです。

\(I\) は \(q\) の凹関数なので右の曲線の山は1つですが、非対称な通信路ではその頂上は \(q=\tfrac12\) にありません。通信路がよく守る記号を多めに送るほうが得だからです。一様な入力から出発し、各段階で入力を、それぞれが現在届けている情報量に応じて重みづけし直します。読み取り欄の下限と上限が、容量を両側から挟み込みます。""",
 [('Mutual information','相互情報量',r"I(X;Y)=H(X)+H(Y)-H(X,Y)"),
  ('Capacity of the Z channel','Z 通信路の容量',r"C_Z=\log_2\!\big(1+(1-b)\,b^{b/(1-b)}\big)")],
 r"For the Z channel with \(b=\tfrac12\): \(b/(1-b)=1\), so \(C=\log_2(1+\tfrac12\cdot\tfrac12)=\log_2 1.25\approx0.322\) bits, reached at \(q^*=0.4\). A uniform input gives only \(I=H(0.25)-\tfrac12H(0.5)\) \(\approx0.811-0.5=0.311\) bits.",
 r"\(b=\tfrac12\) の Z 通信路では \(b/(1-b)=1\) なので \(C=\log_2(1+\tfrac12\cdot\tfrac12)=\log_2 1.25\approx0.322\) ビットで、\(q^*=0.4\) で達成されます。一様な入力では \(I=H(0.25)-\tfrac12H(0.5)\) \(\approx0.811-0.5=0.311\) ビットにとどまります。",
 r"The bounds are those of the Blahut–Arimoto algorithm for discrete memoryless channels; capacity still assumes long codes, and the diagram's bars are a bookkeeping picture of entropies, not a picture of sets.",
 r"上下限は離散無記憶通信路に対するブラフト・有本法のものです。容量はやはり長い符号を前提にしています。図の帯はエントロピーの帳簿を表す図で、集合の図ではありません。",
 r'Why is the best input for the Z channel not uniform?',r'Z 通信路の最適な入力が一様でないのはなぜですか？',
 r"A 0 always arrives intact while a 1 may be lost, so each 0 is more reliable; shifting the input toward 0 raises \(H(Y)\) less than it lowers the noise term \(qH(b)\), up to the optimum \(q^*<\tfrac12\).",r"0 は必ずそのまま届きますが 1 は失われることがあるので、0 のほうが信頼できます。入力を 0 側へずらすと、\(H(Y)\) の減少より雑音の項 \(qH(b)\) の減少のほうが大きく、最適値 \(q^*<\tfrac12\) まで得をします。",
 [p('a',r'0 to 1 probability \(a\)',r'0 から 1 への確率 \(a\)',0,.5,.01,0),p('b',r'1 to 0 probability \(b\)',r'1 から 0 への確率 \(b\)',0,.9,.01,.5),p('q',r'Input probability \(q=P(X=1)\)',r'入力確率 \(q=P(X=1)\)',.01,.99,.01,.5)]),
L('it-simplex','6. Entropy on the simplex: concavity and the tangent plane','6. 単体上のエントロピー：凹性と接平面',
 r"""Every distribution \(p=(p_1,p_2,p_3)\) on three outcomes is a point of a triangle, the probability simplex, with the certain outcomes at the corners and the uniform distribution at the center. Plotting \(H(p)\) as height over the triangle gives a dome: zero at the corners, \(\log_2 3\approx1.585\) bits at the top, and concave everywhere.

Try: Drag the gold point \(P\) and the teal point \(Q\) across the dome, or turn the view.

Concavity has a precise information-theoretic meaning. The tangent plane of the dome at a model \(P\) is the linear function \(p\mapsto-\sum_ip_i\log_2P_i\), so its height above any other distribution \(Q\) is the cross-entropy \(H(Q,P)\), the average code length spent on \(Q\) by a code built for \(P\). The vertical gap between the plane and the dome at \(Q\) is therefore \(H(Q,P)-H(Q)=D(Q\,\|\,P)\), the divergence of experiment 3, and the fact that the dome lies under all its tangent planes is Gibbs' inequality.

The panel on the right cuts the dome along the segment from \(P\) to \(Q\): the entropy is a concave curve and the tangent plane becomes a straight line, touching at \(P\) and standing \(D(Q\,\|\,P)\) above the curve at \(Q\). Move \(P\) to the top of the dome and the plane becomes flat, so the gap is \(\log_2 3-H(Q)\).""",
 r"""3つの結果上の分布 \(p=(p_1,p_2,p_3)\) はどれも三角形（確率単体）の1点で、確実な結果が頂点に、一様分布が中心にあります。三角形の上に \(H(p)\) を高さとしてとるとドームになります。頂点で 0、頂上で \(\log_2 3\approx1.585\) ビットで、至るところ凹です。

試す：ドーム上の金色の点 \(P\) と青緑の点 \(Q\) をドラッグするか、視点を回してください。

凹性には情報理論的な正確な意味があります。モデル \(P\) でのドームの接平面は一次関数 \(p\mapsto-\sum_ip_i\log_2P_i\) なので、他の分布 \(Q\) の上での高さは交差エントロピー \(H(Q,P)\)、つまり \(P\) 用に作った符号で \(Q\) を符号化したときの平均符号長です。したがって \(Q\) での平面とドームの鉛直方向の差は \(H(Q,P)-H(Q)=D(Q\,\|\,P)\) で、実験3のダイバージェンスそのものです。ドームがすべての接平面の下にあることは、ギブスの不等式です。

右図は \(P\) から \(Q\) への線分でドームを切ったものです。エントロピーは凹な曲線、接平面は直線になり、\(P\) で接し、\(Q\) では曲線より \(D(Q\,\|\,P)\) だけ上にあります。\(P\) をドームの頂上へ動かすと平面は水平になり、差は \(\log_2 3-H(Q)\) になります。""",
 [('Tangent plane above the dome','ドームの上の接平面',r"\begin{aligned}H(Q)&\le H(P)+\nabla H(P)\cdot(Q-P)\\&=H(Q,P)\end{aligned}"),
  ('Gap at a point','点での差',r"H(Q,P)-H(Q)=D(Q\,\|\,P)")],
 r"Take \(P=(0.6,0.25,0.15)\) and \(Q=(0.2,0.3,0.5)\). The surprises under \(P\) are \(0.737,\ 2,\ 2.737\) bits, so \(H(Q,P)=0.2\cdot0.737+0.3\cdot2+0.5\cdot2.737\) \(\approx2.116\). With \(H(Q)\approx1.485\), the gap is \(D(Q\,\|\,P)\approx0.631\) bits.",
 r"\(P=(0.6,0.25,0.15)\)、\(Q=(0.2,0.3,0.5)\) とします。\(P\) のもとでの驚きは \(0.737,\ 2,\ 2.737\) ビットなので \(H(Q,P)=0.2\cdot0.737+0.3\cdot2+0.5\cdot2.737\) \(\approx2.116\) です。\(H(Q)\approx1.485\) なので、差は \(D(Q\,\|\,P)\approx0.631\) ビットです。",
 r"The points are kept at least \(0.08\) from every edge so that the tangent plane stays in view; at an edge some \(P_i\to0\) and the plane rises without bound over the opposite corner.",
 r"接平面が画面に収まるように、点はどの辺からも \(0.08\) 以上離しています。辺の上では \(P_i\to0\) となり、平面は向かいの頂点の上で際限なく高くなります。",
 r'Where is the tangent plane horizontal?',r'接平面が水平になるのはどこですか？',
 r"Only at the uniform distribution, where all surprises equal \(\log_2 3\): the top of the dome.",r"一様分布だけです。そこではすべての驚きが \(\log_2 3\) に等しく、ドームの頂上です。",
 [p('p1',r'Model \(P_1\)',r'モデル \(P_1\)',.08,.84,.01,.6),p('p2',r'Model \(P_2\)',r'モデル \(P_2\)',.08,.84,.01,.25),p('q1',r'Distribution \(Q_1\)',r'分布 \(Q_1\)',.08,.84,.01,.2),p('q2',r'Distribution \(Q_2\)',r'分布 \(Q_2\)',.08,.84,.01,.3)])])

add_expansion('calculus-of-variations','Calculus of variations: paths and principles','変分法：経路と原理',r"""The calculus of variations asks which function, rather than which number, makes a quantity as small or as large as possible, or at least stationary. The quantity is an integral that depends on a whole path or shape: the time a bead takes to slide down a wire, the length of a route on the globe, the area of a soap film, the action of a moving body.

Euler and Lagrange showed that a stationary function must satisfy a differential equation, the Euler–Lagrange equation, found by bending the candidate slightly and requiring that the integral not change to first order. That one idea explains the brachistochrone, the fastest wire, which turns out to be a cycloid; geodesics, which are great circles on a sphere; and the principle of least action, which makes Newton's laws the Euler–Lagrange equations of mechanics.

Constraints enter through Lagrange multipliers, as in Dido's problem of enclosing the most area with a fence of given length. Being stationary is not the same as being least. The second variation, through Legendre's condition and conjugate points, decides which stationary shapes are minima, and it is why a soap film between two rings snaps when they are pulled too far apart.

The experiments bend a thrown ball's path to find its Euler–Lagrange equation, compare a parallel of latitude with a great circle, watch an oscillator's action turn from a minimum into a saddle, race beads down a cycloid, solve Dido's problem with its multiplier, and stretch a catenoid soap film until it snaps.""",r"""変分法は、どの数ではなくどの関数が量を最小や最大に、少なくとも停留にするかを問います。その量は経路や形全体に依存する積分です。針金に沿ってビーズが滑り降りる時間、地球上の経路の長さ、石けん膜の面積、運動する物体の作用などです。

オイラーとラグランジュは、停留する関数がある微分方程式、オイラー・ラグランジュ方程式を満たさなければならないことを示しました。候補を少しだけ曲げ、積分が1次の範囲で変わらないことを要請して得られる方程式です。この1つの考えで、最速の針金である最速降下曲線がサイクロイドになること、球面上の測地線が大円であること、そしてニュートンの法則を力学のオイラー・ラグランジュ方程式とする最小作用の原理が説明できます。

制約はラグランジュ乗数で扱います。長さの決まった柵で最大の面積を囲むディドの問題がその例です。停留することと最小であることは同じではありません。第2変分が、ルジャンドルの条件と共役点を通じて、どの停留形が最小かを決めます。2つのリングの間の石けん膜を引き離しすぎると切れるのも、そのためです。

実験では、投げ上げたボールの経路を曲げてオイラー・ラグランジュ方程式を求め、緯線と大円を比べ、振動子の作用が最小から鞍点に変わる様子を見て、サイクロイドでビーズを競争させ、ディドの問題を乗数とともに解き、カテノイドの石けん膜を切れるまで引き伸ばします。""",'geometry','Calculus and mechanics','微積分と力学','University of Cambridge · Calculus of Variations','https://www.damtp.cam.ac.uk/user/tong/variational.html',[
L('euler-lagrange','1. The Euler–Lagrange equation','1. オイラー・ラグランジュ方程式',
 r"""The calculus of variations asks which function makes an integral stationary. Here the integral is the action \(S[q]=\int_0^1L(q,\dot q)\,dt\) of a ball thrown up at \(t=0\) and caught at the same height at \(t=1\), with Lagrangian \(L=\tfrac12\dot q^2-gq\) and \(g=8\). To test a path \(q^*\), bend it into the one-parameter family \(q^*+\varepsilon\eta\), where the variation \(\eta\) vanishes at both ends so the endpoints stay put.

Try: Drag the handle and change the shape of \(\eta\): the curve \(S(\varepsilon)\) is always flat at \(\varepsilon=0\), and the residual strip shows why, since \(\ddot q+g\) is zero only on the stationary path.

Then \(S\) becomes an ordinary function of \(\varepsilon\), and \(q^*\) is stationary when \(dS/d\varepsilon=0\) at \(\varepsilon=0\) for every admissible \(\eta\). Differentiating under the integral and integrating by parts moves the derivative off \(\dot\eta\), and the boundary term drops out because \(\eta(0)=\eta(1)=0\). What is left is the integral of the Euler–Lagrange expression against \(\eta\).

Since \(\eta\) is arbitrary, the fundamental lemma of the calculus of variations forces that expression to vanish at every time: this is the Euler–Lagrange equation. For this Lagrangian it reads \(\ddot q=-g\), Newton's law for uniform gravity.""",
 r"""変分法は、どの関数が積分を停留させるかを問います。ここでの積分は、\(t=0\) で投げ上げ \(t=1\) で同じ高さで受け止めるボールの作用 \(S[q]=\int_0^1L(q,\dot q)\,dt\) で、ラグランジアンは \(L=\tfrac12\dot q^2-gq\)、\(g=8\) です。経路 \(q^*\) を調べるには、それを1パラメータ族 \(q^*+\varepsilon\eta\) に曲げます。変分 \(\eta\) は両端で \(0\) なので、端点は動きません。

試す：ハンドルをドラッグし \(\eta\) の形を変えてください。曲線 \(S(\varepsilon)\) はいつも \(\varepsilon=0\) で平らです。その理由は残差の帯が示しています。\(\ddot q+g\) は停留経路の上でだけ \(0\) になるからです。

すると \(S\) は \(\varepsilon\) の普通の関数になり、許されるすべての \(\eta\) について \(\varepsilon=0\) で \(dS/d\varepsilon=0\) となるとき \(q^*\) は停留します。積分記号の下で微分して部分積分すると、微分が \(\dot\eta\) から外れ、\(\eta(0)=\eta(1)=0\) なので境界項は消えます。残るのは、オイラー・ラグランジュの式と \(\eta\) の積の積分です。

\(\eta\) は任意なので、変分法の基本補題により、その式はあらゆる時刻で \(0\) でなければなりません。これがオイラー・ラグランジュ方程式です。このラグランジアンでは \(\ddot q=-g\) となり、一様な重力のもとでのニュートンの法則です。""",
 [('Euler–Lagrange equation','オイラー・ラグランジュ方程式',r"\frac{d}{dt}\frac{\partial L}{\partial\dot q}-\frac{\partial L}{\partial q}=0"),
  ('Change of the action','作用の変化',r"\begin{aligned}&\frac{dS}{d\varepsilon}\Big|_{0}\\&\quad{}=-\int_0^1\Big(\frac{d}{dt}\frac{\partial L}{\partial\dot q}-\frac{\partial L}{\partial q}\Big)\eta\,dt\end{aligned}")],
 r"With \(g=8\) and \(q(0)=q(1)=0\), integrating \(\ddot q=-8\) twice gives \(q^*=4t(1-t)\). For \(\eta=\sin\pi t\) the change of action is exactly \(\Delta S=\tfrac12\varepsilon^2\int_0^1\pi^2\cos^2\pi t\,dt=\pi^2\varepsilon^2/4\), because the term linear in \(\varepsilon\) vanishes. At \(\varepsilon=0.3\) the action rises by \(0.222\).",
 r"\(g=8\)、\(q(0)=q(1)=0\) のもとで \(\ddot q=-8\) を2回積分すると \(q^*=4t(1-t)\) です。\(\eta=\sin\pi t\) では、\(\varepsilon\) の1次の項が消えるので、作用の変化はちょうど \(\Delta S=\tfrac12\varepsilon^2\int_0^1\pi^2\cos^2\pi t\,dt=\pi^2\varepsilon^2/4\) です。\(\varepsilon=0.3\) では作用は \(0.222\) 増えます。",
 r"A stationary path need not be a minimum. Here it is one, because \(L\) is convex in \(\dot q\) and the time interval is short; the least-action experiment shows a stationary path that is only a saddle.",
 r"停留経路が最小とは限りません。ここで最小になるのは、\(L\) が \(\dot q\) について凸で時間区間が短いからです。最小作用の実験では、鞍点にすぎない停留経路が現れます。",
 'Why must the variation vanish at both ends?','変分が両端で0でなければならないのはなぜですか？',
 r"The boundary term \(\big[\eta\,\partial L/\partial\dot q\big]_0^1\) from the integration by parts drops out only when \(\eta(0)=\eta(1)=0\); otherwise the endpoints would move and the problem would change.",r"部分積分で出る境界項 \(\big[\eta\,\partial L/\partial\dot q\big]_0^1\) は \(\eta(0)=\eta(1)=0\) のときだけ消えるからです。そうでなければ端点が動き、問題そのものが変わってしまいます。",
 [p('bend',r'Bend \(\varepsilon\)',r'曲がり \(\varepsilon\)',-1,1,0.05,0.3),['shape',r'Variation \(\eta\)',r'変分 \(\eta\)',0,2,1,0,[[r'\(\sin\pi t\)',r'\(\sin\pi t\)'],[r'\(\sin2\pi t\)',r'\(\sin2\pi t\)'],['Lopsided','非対称']]]]),
L('geodesic','2. Geodesics on a sphere','2. 球面上の測地線',
 r"""Two cities share a latitude \(\varphi_0\) and lie a longitude gap \(\Delta\lambda\) apart. On a longitude–latitude map the parallel joining them is a straight line, but the map is not to scale. The metric of the unit sphere is \(ds^2=d\varphi^2+\cos^2\!\varphi\,d\lambda^2\), so a degree of longitude is worth only \(\cos\varphi\) of a degree of latitude.

Try: Drag the handle from the parallel toward the nearer pole and stop where the length is least.

A shortest path minimizes \(\int ds\), and the Euler–Lagrange equation of this length functional defines the geodesics. On the sphere they are great circles, the curves cut out by planes through the center, and in map coordinates the great circle through the two cities obeys \(\tan\varphi=A\cos\lambda\), with \(\lambda\) measured from the midpoint.

The handle deforms the path through a one-parameter family that runs from the parallel (pull \(0\)) through the great circle (pull \(1\)) and beyond. The length curve below is stationary, and least, at the great circle. On the map it bulges toward the nearer pole, because it trades a little extra north–south distance for cheaper east–west travel at higher latitude.

On the globe the plane of the great circle passes through the center, while the plane of the parallel misses it. This is why the great-circle route from Tokyo to Los Angeles arcs north toward the Aleutian Islands.""",
 r"""2つの都市が同じ緯度 \(\varphi_0\) にあり、経度差 \(\Delta\lambda\) だけ離れています。経度・緯度の地図では2都市を結ぶ緯線は直線ですが、この地図は正しい縮尺ではありません。単位球面の計量は \(ds^2=d\varphi^2+\cos^2\!\varphi\,d\lambda^2\) なので、経度1度は緯度1度の \(\cos\varphi\) 倍の長さしかありません。

試す：ハンドルを緯線から近い方の極に向けてドラッグし、長さが最小になるところで止めてください。

最短経路は \(\int ds\) を最小にし、この長さ汎関数のオイラー・ラグランジュ方程式が測地線を定めます。球面上の測地線は大円、つまり中心を通る平面で切り取られる曲線です。地図の座標では、2都市を通る大円は中点から測った経度 \(\lambda\) について \(\tan\varphi=A\cos\lambda\) を満たします。

ハンドルは、緯線（引き寄せ \(0\)）から大円（引き寄せ \(1\)）を通ってその先まで続く1パラメータ族に沿って経路を変形します。下の長さの曲線は大円で停留し、最小になります。地図の上で大円が近い方の極へ膨らむのは、南北方向に少し余分に進む代わりに、高緯度で東西方向の移動を安く済ませるからです。

地球儀では大円の平面は中心を通りますが、緯線の平面は中心を通りません。東京からロサンゼルスへの大円航路がアリューシャン列島の方へ北に弧を描くのはこのためです。""",
 [('Shortest path','最短経路',r"\delta\int ds=0"),
  ('Metric of the sphere','球面の計量',r"ds^2=d\varphi^2+\cos^2\!\varphi\,d\lambda^2"),
  ('Great circle','大円',r"\tan\varphi=A\cos\lambda")],
 r"At \(\varphi_0=40^\circ\) and \(\Delta\lambda=100^\circ\), the parallel has length \(\Delta\lambda\cos\varphi_0=1.745\times0.766=1.337\) on the unit sphere, about 8,520 km on Earth. The great circle has length \(2\arcsin\big(\cos\varphi_0\sin\tfrac{\Delta\lambda}2\big)\) \(=2\arcsin(0.587)=1.254\), about 7,990 km, a saving of about 530 km.",
 r"\(\varphi_0=40^\circ\)、\(\Delta\lambda=100^\circ\) では、緯線の長さは単位球面上で \(\Delta\lambda\cos\varphi_0=1.745\times0.766=1.337\)、地球上で約 8,520 km です。大円の長さは \(2\arcsin\big(\cos\varphi_0\sin\tfrac{\Delta\lambda}2\big)\) \(=2\arcsin(0.587)=1.254\)、約 7,990 km で、約 530 km 短くなります。",
 r"A straight line in coordinates need not be straight in the geometry: straightness belongs to the metric, not to the chart. Every great-circle arc is a geodesic, but an arc longer than half the circle is not the shortest path between its ends.",
 r"座標の上の直線が幾何的にまっすぐとは限りません。まっすぐさは地図ではなく計量の性質です。大円の弧はどれも測地線ですが、半周より長い弧は両端を結ぶ最短経路ではありません。",
 'Why does the shortest route look curved on the map?','地図上で最短経路が曲がって見えるのはなぜですか？',
 r"The map stretches east–west distances by \(1/\cos\varphi\), so a path saves length by moving toward the pole, where degrees of longitude are shorter.",r"地図は東西方向の距離を \(1/\cos\varphi\) 倍に引き伸ばしているので、経度1度が短くなる極の方へ寄ると経路が短くなるからです。",
 [p('latitude',r'Latitude \(\varphi_0\) of both cities (°)',r'両都市の緯度 \(\varphi_0\)（°）',-80,80,5,40),p('arc',r'Longitude gap \(\Delta\lambda\) (°)',r'経度差 \(\Delta\lambda\)（°）',20,170,5,100),p('pull','Pull toward the great circle','大円への引き寄せ',0,2,0.05,0.5)]),
L('least-action','3. Least action, and when it is not least','3. 最小作用の原理と、最小でない場合',
 r"""Hamilton's principle says that a mechanical motion makes the action \(S=\int L\,dt\) stationary, and the name least action suggests a minimum. The harmonic oscillator \(L=\tfrac12\dot q^2-\tfrac12q^2\), traveling from \(q(0)=0\) to \(q(T)=1\), shows when that is true. Its Euler–Lagrange equation \(\ddot q=-q\) gives the classical path \(q^*=\sin t/\sin T\), whose action is \(\tfrac12\cot T\).

Try: Choose \(T\) and the mode, and drag the amplitude to move along the three parabolas \(\Delta S(\varepsilon)\).

Because \(L\) is quadratic, the change of action along a variation \(\varepsilon\eta\) is exactly the second variation \(\tfrac12\varepsilon^2\int_0^T(\dot\eta^2-\eta^2)\,dt\), with no higher terms. For the sine modes \(\eta_k=\sin(k\pi t/T)\) this equals \(\varepsilon^2\tfrac T4\big((k\pi/T)^2-1\big)\): the kinetic part penalizes fast wiggles, while the potential part rewards slow, large ones.

While \(T<\pi\) every mode raises the action, so the classical path is a true minimum. At \(T=\pi\) the slowest mode costs nothing to second order: \(t=\pi\) is a conjugate point, where the classical paths leaving \(q(0)=0\) with different speeds all meet again. Past it the \(k=1\) coefficient turns negative and the classical path becomes a saddle, stationary but not least.""",
 r"""ハミルトンの原理は、力学的な運動が作用 \(S=\int L\,dt\) を停留させると述べます。最小作用という名前は最小を思わせます。\(q(0)=0\) から \(q(T)=1\) まで進む調和振動子 \(L=\tfrac12\dot q^2-\tfrac12q^2\) で、それが正しい場合を調べます。オイラー・ラグランジュ方程式 \(\ddot q=-q\) から古典経路 \(q^*=\sin t/\sin T\) が得られ、その作用は \(\tfrac12\cot T\) です。

試す：\(T\) とモードを選び、振幅をドラッグして3本の放物線 \(\Delta S(\varepsilon)\) の上を動いてください。

\(L\) は2次式なので、変分 \(\varepsilon\eta\) に沿った作用の変化はちょうど第2変分 \(\tfrac12\varepsilon^2\int_0^T(\dot\eta^2-\eta^2)\,dt\) に等しく、高次の項はありません。正弦モード \(\eta_k=\sin(k\pi t/T)\) ではこれは \(\varepsilon^2\tfrac T4\big((k\pi/T)^2-1\big)\) です。運動エネルギーの部分は速い揺れを罰し、ポテンシャルの部分はゆっくりした大きな揺れを得にします。

\(T<\pi\) の間はどのモードも作用を上げるので、古典経路は本当に最小です。\(T=\pi\) では最も遅いモードが2次の範囲で何の負担にもなりません。\(t=\pi\) は共役点で、\(q(0)=0\) から異なる速さで出発した古典経路がすべて再び出会う点です。それを越えると \(k=1\) の係数が負になり、古典経路は鞍点、つまり停留するが最小でない経路になります。""",
 [('Action','作用',r"S[q]=\int_0^T\tfrac12(\dot q^2-q^2)\,dt"),
  ('Change along a mode','モードに沿った変化',r"\begin{aligned}&S[q^*+\varepsilon\eta_k]-S[q^*]\\&\quad{}=\varepsilon^2\,\frac T4\Big(\frac{k^2\pi^2}{T^2}-1\Big)\end{aligned}")],
 r"For \(T=3\pi/2\) and \(k=1\) the coefficient is \(\tfrac{3\pi}8\big(\tfrac49-1\big)\approx-0.654\), so the amplitude \(\varepsilon=0.35\) lowers the action by \(0.080\), even though \(\delta S=0\). For \(k=2\) the coefficient is \(\tfrac{3\pi}8\big(\tfrac{16}9-1\big)\approx0.916\), so that variation raises it.",
 r"\(T=3\pi/2\)、\(k=1\) では係数は \(\tfrac{3\pi}8\big(\tfrac49-1\big)\approx-0.654\) なので、\(\delta S=0\) であっても振幅 \(\varepsilon=0.35\) で作用は \(0.080\) 下がります。\(k=2\) では係数が \(\tfrac{3\pi}8\big(\tfrac{16}9-1\big)\approx0.916\) なので、その変分は作用を上げます。",
 r"Least action is shorthand. Hamilton's principle only asks for \(\delta S=0\), and past the first conjugate point the action of the true motion is a saddle value, not a minimum.",
 r"最小作用は略称です。ハミルトンの原理が求めるのは \(\delta S=0\) だけで、最初の共役点を越えると実際の運動の作用は最小値ではなく鞍点の値になります。",
 r'What happens to the slowest variation at \(T=\pi\)?',r'\(T=\pi\) で最も遅い変分はどうなりますか？',
 r"Its coefficient \(\tfrac T4\big((\pi/T)^2-1\big)\) vanishes, so to second order it costs no action: the classical paths through \(q(0)=0\) refocus at \(t=\pi\), a conjugate point.",r"係数 \(\tfrac T4\big((\pi/T)^2-1\big)\) が \(0\) になるので、2次の範囲で作用を変えません。\(q(0)=0\) を通る古典経路が \(t=\pi\) で再び集まります。これが共役点です。",
 [p('amplitude',r'Variation amplitude \(\varepsilon\)',r'変分の振幅 \(\varepsilon\)',-1,1,0.05,0.35),['span',r'Time span \(T\)',r'時間幅 \(T\)',0,3,1,1,[[r'\(\pi/2\)',r'\(\pi/2\)'],[r'\(3\pi/4\)',r'\(3\pi/4\)'],[r'\(5\pi/4\)',r'\(5\pi/4\)'],[r'\(3\pi/2\)',r'\(3\pi/2\)']]],['mode',r'Variation \(k\)',r'変分 \(k\)',1,3,1,1,[['1','1'],['2','2'],['3','3']]]]),
L('cv-brachistochrone','4. The brachistochrone and the cycloid','4. 最速降下曲線とサイクロイド',
 r"""In 1696 Johann Bernoulli challenged the mathematicians of Europe: which wire from \(A\) to a lower point \(B\) carries a bead there fastest under gravity, starting from rest and without friction? Measure \(y\) downward from \(A\).

Try: Bend the dashed trial wire by its control point: no shape beats the cycloid.

Energy conservation fixes the speed at depth \(y\) as \(v=\sqrt{2gy}\), whatever the wire, so the descent time is the functional \(T[y]=\int ds/v\). Its integrand does not depend on \(x\), so the Euler–Lagrange equation has a first integral, the Beltrami identity \(F-y'F_{y'}=\text{const}\), which here becomes \(y\,(1+y'^2)=2r\). The solution is the cycloid traced by a point on a circle of radius \(r\) rolling along the underside of the horizontal line through \(A\): \(x=r(\theta-\sin\theta)\), \(y=r(1-\cos\theta)\). The end point fixes the rolling angle \(\theta_B\) through \((\theta_B-\sin\theta_B)/(1-\cos\theta_B)=X/Y\), then \(r\), and the time is \(T=\theta_B\sqrt{r/g}\).

The straight line is the shortest wire but not the fastest. The cycloid drops steeply at first, so its bead gains speed early and spends the rest of the trip moving fast. Drag \(B\) far to the right and the fastest wire even dips below \(B\) and climbs back up to it. The race replays the three descents with the same energy law for every bead.""",
 r"""1696年、ヨハン・ベルヌーイはヨーロッパの数学者に問題を出しました。静止から摩擦なしに重力で滑るビーズを、\(A\) からそれより低い点 \(B\) まで最も速く運ぶ針金はどれか、という問題です。\(A\) から下向きに \(y\) を測ります。

試す：破線の試行の針金を制御点で曲げてみてください。サイクロイドに勝つ形はありません。

エネルギー保存により、深さ \(y\) での速さは針金によらず \(v=\sqrt{2gy}\) なので、降下時間は汎関数 \(T[y]=\int ds/v\) です。被積分関数は \(x\) に依存しないので、オイラー・ラグランジュ方程式には第1積分、ベルトラミの恒等式 \(F-y'F_{y'}=\text{const}\) があり、ここでは \(y\,(1+y'^2)=2r\) になります。その解は、\(A\) を通る水平線の下側に沿って転がる半径 \(r\) の円の上の1点が描くサイクロイド \(x=r(\theta-\sin\theta)\)、\(y=r(1-\cos\theta)\) です。終点から \((\theta_B-\sin\theta_B)/(1-\cos\theta_B)=X/Y\) によって回転角 \(\theta_B\) が決まり、次に \(r\) が決まって、時間は \(T=\theta_B\sqrt{r/g}\) です。

直線は最も短い針金ですが、最も速くはありません。サイクロイドは最初に急に落ちるので、ビーズは早く速さを得て、残りの道のりを速く進みます。\(B\) を右に遠くまでドラッグすると、最速の針金は \(B\) より下まで下がってから \(B\) へ上り返します。競争は、どのビーズにも同じエネルギーの法則を当てはめて3つの降下を再生します。""",
 [('Descent time','降下時間',r"T[y]=\int_0^{X}\frac{\sqrt{1+y^{\prime2}}}{\sqrt{2gy}}\,dx"),
  ('First integral','第一積分',r"y\,(1+y^{\prime2})=2r"),
  ('Cycloid','サイクロイド',r"\begin{aligned}x&=r(\theta-\sin\theta)\\\ \ y&=r(1-\cos\theta)\end{aligned}")],
 r"For \(B=(2,1)\) m, solving \((\theta-\sin\theta)/(1-\cos\theta)=2\) gives \(\theta_B=3.508\) and \(r=1/(1-\cos\theta_B)=0.517\) m, so \(T=3.508\sqrt{0.517/9.81}=0.806\) s. Since \(\theta_B>\pi\), this wire dips below \(B\). The straight line takes \(\sqrt5\,\sqrt{2/9.81}=1.010\) s, a quarter longer.",
 r"\(B=(2,1)\) m では、\((\theta-\sin\theta)/(1-\cos\theta)=2\) を解いて \(\theta_B=3.508\)、\(r=1/(1-\cos\theta_B)=0.517\) m となり、\(T=3.508\sqrt{0.517/9.81}=0.806\) s です。\(\theta_B>\pi\) なので、この針金は \(B\) より下まで下がります。直線では \(\sqrt5\,\sqrt{2/9.81}=1.010\) s かかり、4分の1ほど長くなります。",
 r"The model ignores friction and the bead's rotation; with friction the fastest curve changes. The cycloid is also the tautochrone: released from rest anywhere on an upturned arch, a bead reaches the bottom in the same time \(\pi\sqrt{r/g}\).",
 r"このモデルは摩擦とビーズの回転を無視しています。摩擦があると最速の曲線は変わります。サイクロイドは等時曲線でもあり、上下を逆にしたアーチのどこから静かに放しても、ビーズは同じ時間 \(\pi\sqrt{r/g}\) で底に着きます。",
 'Why is the speed at a given depth the same on every wire?','ある深さでの速さがどの針金でも同じなのはなぜですか？',
 r"Without friction the normal force does no work, so \(\tfrac12mv^2=mgy\) gives \(v=\sqrt{2gy}\) at depth \(y\), whatever the path.",r"摩擦がなければ垂直抗力は仕事をしないので、\(\tfrac12mv^2=mgy\) から深さ \(y\) で \(v=\sqrt{2gy}\) となり、経路によらないからです。",
 [p('bx',r'Horizontal distance \(X\) to \(B\) (m)',r'\(B\) までの水平距離 \(X\)（m）',0.5,4,0.1,2),p('by',r'Drop \(Y\) to \(B\) (m)',r'\(B\) までの落差 \(Y\)（m）',0.5,2,0.1,1)]),
L('cv-isoperimetric','5. Dido\u2019s problem: a multiplier and the second variation','5. ディドの問題：乗数と第2変分',
 r"""Legend says Queen Dido was granted as much land as an oxhide could enclose, cut the hide into a thin strip, and laid it in an arc against the coast. With a straight shore from \(-1\) to \(1\) and a fence of fixed length \(\ell\), which curve \(y(x)\) encloses the most area \(A=\int y\,dx\)?

Try: Move the trial fence along the variation and check that the area never rises above its starting value.

The length constraint \(\int\sqrt{1+y'^2}\,dx=\ell\) is handled as in ordinary calculus, with a Lagrange multiplier: make \(\int\big(\lambda\sqrt{1+y'^2}-y\big)dx\) stationary. Its Euler–Lagrange equation, \(\frac{d}{dx}\big(\lambda y'/\sqrt{1+y'^2}\big)=-1\), says that the fence has constant curvature \(1/\lambda\), so the answer is a circular arc of radius \(R=\lambda\) through the two ends. The multiplier has the same meaning as in optimization: \(dA^*/d\ell=\lambda\), the extra area bought by one more unit of fence.

Stationary is not yet maximal. For a functional \(\int F(x,y,y')\,dx\), Legendre's necessary condition for a minimum is \(F_{y'y'}\ge0\) along the curve. Here \(F_{y'y'}=\lambda/(1+y'^2)^{3/2}\), and the strip shows it positive everywhere, which is the sign for a minimum of \(\lambda\ell-A\), so for a maximum of the area.

The right panel tests the second variation directly: the trial fence moves along a variation \(\eta\) while a correction keeps its length exactly \(\ell\), and the area change \(\Delta A(\varepsilon)\) is flat at \(0\) and bends downward.""",
 r"""伝説によると、女王ディドは牛の皮1枚で囲めるだけの土地を与えられ、皮を細い紐に切って海岸に沿って弧状に並べました。\(-1\) から \(1\) までのまっすぐな海岸と長さ \(\ell\) の柵があるとき、どの曲線 \(y(x)\) が最大の面積 \(A=\int y\,dx\) を囲むでしょうか。

試す：試行の柵を変分に沿って動かし、面積が元の値を決して超えないことを確かめてください。

長さの制約 \(\int\sqrt{1+y'^2}\,dx=\ell\) は、普通の微積分と同じくラグランジュ乗数で扱います。\(\int\big(\lambda\sqrt{1+y'^2}-y\big)dx\) を停留させるのです。そのオイラー・ラグランジュ方程式 \(\frac{d}{dx}\big(\lambda y'/\sqrt{1+y'^2}\big)=-1\) は、柵の曲率が一定値 \(1/\lambda\) であることを述べているので、答えは両端を通る半径 \(R=\lambda\) の円弧です。乗数は最適化と同じ意味をもちます。\(dA^*/d\ell=\lambda\)、つまり柵を1単位延ばして得られる面積です。

停留しただけではまだ最大とはいえません。汎関数 \(\int F(x,y,y')\,dx\) について、最小のためのルジャンドルの必要条件は曲線に沿って \(F_{y'y'}\ge0\) となることです。ここでは \(F_{y'y'}=\lambda/(1+y'^2)^{3/2}\) で、帯はそれが至るところ正であることを示しています。これは \(\lambda\ell-A\) が最小、つまり面積が最大となる向きの符号です。

右の図は第2変分を直接確かめます。試行の柵は変分 \(\eta\) に沿って動き、補正によって長さはちょうど \(\ell\) に保たれます。面積の変化 \(\Delta A(\varepsilon)\) は \(0\) で平らで、下に曲がります。""",
 [('Stationary fence','停留する柵',r"\begin{aligned}&\delta\!\int\!\big(\lambda\sqrt{1+y^{\prime2}}-y\big)\,dx=0\\&\quad\Rightarrow\ \kappa=\frac1\lambda\end{aligned}"),
  ('Meaning of the multiplier','乗数の意味',r"\frac{dA^*}{d\ell}=\lambda=R"),
  ("Legendre's condition",'ルジャンドルの条件',r"F_{y^\prime y^\prime}=\frac{\lambda}{(1+y^{\prime2})^{3/2}}>0")],
 r"For \(\ell=2.6\), solving \(2R\arcsin(1/R)=2.6\) gives \(R=\lambda=1.064\). The arc encloses \(A=R^2\arcsin(1/R)-\sqrt{R^2-1}=1.019\). A parabola \(y=c(1-x^2)\) of the same length encloses \(1.001\), and two straight sides of length \(1.3\) enclose only \(\sqrt{1.3^2-1}=0.831\).",
 r"\(\ell=2.6\) では、\(2R\arcsin(1/R)=2.6\) を解いて \(R=\lambda=1.064\) です。円弧が囲む面積は \(A=R^2\arcsin(1/R)-\sqrt{R^2-1}=1.019\) です。同じ長さの放物線 \(y=c(1-x^2)\) は \(1.001\) を囲み、長さ \(1.3\) の2本の直線は \(\sqrt{1.3^2-1}=0.831\) しか囲みません。",
 r"Legendre's condition is necessary, not sufficient: a sufficient test also needs Jacobi's condition, that no conjugate point lies inside the interval, as the least-action experiment shows. The arc must stay a graph over \([-1,1]\), so \(\ell<\pi\), the semicircle.",
 r"ルジャンドルの条件は必要条件であって十分条件ではありません。十分であるためには、最小作用の実験が示すように、区間の内部に共役点がないというヤコビの条件も必要です。円弧が \([-1,1]\) 上のグラフであるためには、半円の長さ \(\pi\) より短い \(\ell<\pi\) でなければなりません。",
 r'What does the multiplier \(\lambda\) measure here?',r'ここで乗数 \(\lambda\) は何を測っていますか？',
 r"The marginal area per unit of fence, \(dA^*/d\ell=\lambda\), which equals the radius \(R\) of the optimal arc.",r"柵1単位あたりの面積の増分 \(dA^*/d\ell=\lambda\) で、最適な円弧の半径 \(R\) に等しくなります。",
 [p('len',r'Fence length \(\ell\)',r'柵の長さ \(\ell\)',2.1,2.9,0.05,2.6),['shape',r'Variation \(\eta\)',r'変分 \(\eta\)',0,2,1,0,[[r'\(\sin\pi x\)',r'\(\sin\pi x\)'],[r'\(\cos\tfrac{3\pi x}{2}\)',r'\(\cos\tfrac{3\pi x}{2}\)'],['Lopsided','非対称']]],p('eps',r'Variation size \(\varepsilon\)',r'変分の大きさ \(\varepsilon\)',-0.3,0.3,0.02,0.12)]),
L('cv-catenoid','6. The catenoid soap film and where it snaps','6. カテノイドの石けん膜と、それが切れるところ',
 r"""Dip two coaxial wire rings of radius \(1\) in soapy water and pull them apart to a separation \(2h\). Surface tension draws the film to a surface of least area, a minimal surface with zero mean curvature.

Try: Pull the rings apart slowly and watch the wide film and the thin film approach each other until the film snaps.

By symmetry the film is a surface of revolution \(r(z)\), with area \(A=2\pi\int_{-h}^{h}r\sqrt{1+r'^2}\,dz\). The integrand does not involve \(z\), so the Beltrami identity gives \(r/\sqrt{1+r'^2}=c\), whose solution is the catenary \(r=c\cosh(z/c)\). Rotated, it is the catenoid, and \(c\) is the radius of its neck.

The rings demand \(c\cosh(h/c)=1\). Plotting \(h=c\cosh^{-1}(1/c)\) against \(c\) shows a hump: for \(h<h_{\max}\approx0.6627\) there are two solutions, a wide neck and a thin one, and for larger \(h\) there are none. Both are stationary, and the second variation separates them. The wide film is a local minimum, while the thin one has a pinching mode that lowers its area, so it is never seen.

As the rings separate, the two branches approach each other and merge at \(h_{\max}\), where the wide film loses its stability and the film snaps into two flat discs, the Goldschmidt solution of area \(2\pi\). Even earlier, from \(h\approx0.528\), the two discs have less area than the catenoid, which survives as a metastable film because breaking it requires a large disturbance.""",
 r"""半径 \(1\) の同軸の針金のリングを2つ石けん水に浸し、間隔 \(2h\) まで引き離します。表面張力が膜を面積最小の曲面、つまり平均曲率が \(0\) の極小曲面に引き寄せます。

試す：リングをゆっくり引き離し、太い膜と細い膜が近づいて、やがて膜が切れる様子を見てください。

対称性から膜は回転面 \(r(z)\) で、面積は \(A=2\pi\int_{-h}^{h}r\sqrt{1+r'^2}\,dz\) です。被積分関数は \(z\) を含まないので、ベルトラミの恒等式から \(r/\sqrt{1+r'^2}=c\) が得られ、その解は懸垂線 \(r=c\cosh(z/c)\) です。これを回転させたものがカテノイドで、\(c\) はその首の半径です。

リングは \(c\cosh(h/c)=1\) を要求します。\(h=c\cosh^{-1}(1/c)\) を \(c\) に対して描くと山形になります。\(h<h_{\max}\approx0.6627\) では解が2つ、太い首と細い首があり、それより大きい \(h\) では解がありません。どちらも停留しており、第2変分が両者を区別します。太い膜は局所的な最小ですが、細い膜には面積を下げるくびれのモードがあるので、実際には見られません。

リングを離していくと2つの枝は近づき、\(h_{\max}\) で合流します。そこで太い膜は安定性を失い、膜は切れて2枚の平らな円板、面積 \(2\pi\) のゴールドシュミット解になります。それより前の \(h\approx0.528\) から、2枚の円板の方がカテノイドより面積が小さくなりますが、膜を壊すには大きな乱れが必要なので、カテノイドは準安定な膜として残ります。""",
 [('Area of the film','膜の面積',r"A=2\pi\int_{-h}^{h}r\sqrt{1+r^{\prime2}}\,dz"),
  ('Catenary','懸垂線',r"r=c\cosh\frac zc"),
  ('Condition at the rings','リングでの条件',r"c\cosh\frac hc=1"),
  ('Area of the catenoid','カテノイドの面積',r"A=\pi c\Big(2h+c\sinh\frac{2h}c\Big)")],
 r"At \(h=0.5\), the equation \(c\cosh(0.5/c)=1\) has the roots \(c=0.848\) and \(c=0.235\). The wide film has area \(\pi c\big(2h+c\sinh(2h/c)\big)=5.99\), just under the two discs' \(2\pi=6.28\). The thin film has area \(6.85\), more than both.",
 r"\(h=0.5\) では、方程式 \(c\cosh(0.5/c)=1\) の根は \(c=0.848\) と \(c=0.235\) です。太い膜の面積は \(\pi c\big(2h+c\sinh(2h/c)\big)=5.99\) で、2枚の円板の \(2\pi=6.28\) をわずかに下回ります。細い膜の面積は \(6.85\) で、どちらよりも大きくなります。",
 r"The model neglects gravity and the film's thickness, so the mean curvature is exactly zero. The snap itself is a fast dynamic event that this static model does not follow; it only says when no catenoid is left. The film is drawn translucent for clarity.",
 r"このモデルは重力と膜の厚さを無視しているので、平均曲率はちょうど \(0\) です。膜が切れる過程そのものは速い動的な現象で、この静的なモデルでは追えません。分かるのはカテノイドがなくなる時点だけです。膜は見やすさのため半透明に描いています。",
 'Why are there two catenoids for the same rings?','同じリングにカテノイドが2つあるのはなぜですか？',
 r"The condition \(c\cosh(h/c)=1\) has two roots when \(h<h_{\max}\). Both films are stationary, but only the wide one is a local minimum of area.",r"\(h<h_{\max}\) のとき条件 \(c\cosh(h/c)=1\) には根が2つあるからです。どちらの膜も停留しますが、面積の局所的な最小は太い方だけです。",
 [p('sep',r'Ring separation \(2h\)',r'リングの間隔 \(2h\)',0.2,1.5,0.01,1),['branch','Film','膜',0,1,1,0,[['Wide neck','太い首'],['Thin neck','細い首']]]])])

add_expansion('classical-mechanics','Classical mechanics: motion and forces','古典力学：運動と力','Projectiles, oscillators, and orbital motion.','投射・振動子・軌道運動を調べます。','physics','Vectors and calculus','ベクトルと微積分','OpenStax · University Physics, Volume 1','https://openstax.org/details/books/university-physics-volume-1',[
L('projectile','1. Projectile motion','1. 放物運動','Change launch angle and inspect the trajectory, range, and conserved horizontal velocity.','発射角を変え、軌道・飛距離・水平速度を調べます。',r'\mathbf r(t)=\mathbf r_0+\mathbf v_0t+\tfrac12\mathbf gt^2','At 45° without drag, range is maximal for fixed speed.','空気抵抗なしで速さ一定なら45°で飛距離が最大です。','The model neglects air resistance and Earth curvature.','モデルは空気抵抗と地球の曲率を無視します。','What remains constant?','何が一定ですか？','Horizontal velocity, while vertical velocity changes by gravity.','水平速度は一定で、鉛直速度は重力で変化します。',[p('angle','Launch angle (degrees)','発射角（度）',10,80,1,45),p('speed','Launch speed','初速',5,30,1,18)]),
L('oscillator','2. Harmonic oscillator','2. 調和振動子','Tune damping and stiffness to move between underdamped, critical, and overdamped motion.','減衰とばね定数を変え、減衰不足・臨界・過減衰を比べます。',r'm\ddot x+c\dot x+kx=0','Critical damping returns fastest without overshoot.','臨界減衰は行き過ぎなく最速で戻ります。','The spring is linear and the mass is point-like.','ばねは線形で、質点モデルです。','What sets the regime?','状態を決めるものは？','The discriminant c²−4mk.','判別式c²−4mkです。',[p('damping','Damping c','減衰 c',0,8,.1,1),p('stiffness','Stiffness k','剛性 k',1,9,.5,4)]),
L('mechanics-orbit','3. Orbital motion','3. 軌道運動','Change tangential speed and see circular, elliptical, or escaping paths in a teaching model.','接線速度を変え、円・楕円・脱出軌道を教育用モデルで見ます。',r'\ddot{\mathbf r}=-\mu\frac{\mathbf r}{\|\mathbf r\|^3}','At circular speed, radius and speed remain constant.','円軌道速度では半径と速さが一定です。','The two-body model omits perturbations and relativistic corrections.','二体モデルは摂動と相対論的補正を無視します。','What is conserved?','何が保存されますか？','In the ideal model, energy and angular momentum.','理想モデルではエネルギーと角運動量です。',[p('speed','Tangential speed','接線速度',.5,2,.05,1),p('mu','Gravity scale','重力尺度',.5,2,.05,1)])])

add_expansion('electromagnetism','Electromagnetism: fields and induction','電磁気学：場と誘導','Electric fields, magnetic forces, and changing flux.','電場・磁力・変化する磁束を可視化します。','physics','Vectors and calculus','ベクトルと微積分','MIT OpenCourseWare · Electricity and Magnetism','https://ocw.mit.edu/courses/8-02-physics-ii-electricity-and-magnetism-spring-2013/',[
L('electric-field','1. Electric field lines','1. 電場線','Move two charges and inspect the vector field and equipotential contours.','2つの電荷を動かし、ベクトル場と等電位線を調べます。',[r"\mathbf E=\frac1{4\pi\varepsilon_0}\sum_iq_i\frac{\mathbf r-\mathbf r_i}{\|\mathbf r-\mathbf r_i\|^3}"],'Field lines leave positive charges and enter negative charges.','電場線は正電荷から出て負電荷に入ります。','The point-charge field diverges at the charge location.','点電荷の場は電荷位置で発散します。','How is direction encoded?','方向はどのように表されますか？','By arrows aligned with the local electric field vector.','局所電場ベクトルに沿う矢印です。',[p('q1','Charge 1','電荷1',-2,2,.1,1),p('q2','Charge 2','電荷2',-2,2,.1,-1)]),
L('lorentz','2. Lorentz force','2. ローレンツ力','Change velocity and magnetic field to see circular or helical motion.','速度と磁場を変え、円運動やらせん運動を見ます。',[r"\mathbf F=q(\mathbf E+\mathbf v\times\mathbf B)"],'A velocity perpendicular to B bends continuously; parallel velocity is unchanged.','Bに垂直な速度は曲がり続け、平行成分は変わりません。','The nonrelativistic model assumes speeds well below c.','非相対論モデルで、速さは光速より十分小さいとします。','Which component does magnetic force not change?','磁力が変えない成分は？','The component of velocity parallel to the magnetic field.','磁場に平行な速度成分です。',[p('b','Magnetic field','磁場',.2,2,.1,1),p('vz','Parallel velocity','平行速度',-1,1,.1,.3)]),
L('induction','3. Faraday induction','3. ファラデー誘導','Sweep a magnet through a loop and track flux, induced emf, and current direction.','磁石をコイルの中で動かし、磁束・起電力・電流方向を追います。',[r"\mathcal E=-\frac{d\Phi_B}{dt}"],'Faster flux change produces larger induced emf.','磁束の変化が速いほど起電力は大きくなります。','The loop is idealized with constant resistance and no self-inductance.','コイルは抵抗一定で自己インダクタンスなしと理想化します。','Why is there a minus sign?','マイナス符号はなぜですか？','Lenz’s law: the induced effect opposes the flux change.','レンツの法則で、誘導効果は磁束変化に逆らいます。',[p('position','Magnet position','磁石の位置',-2,2,.1,0),p('speed','Sweep speed','移動速度',.2,2,.1,1)])])

add_expansion('optics','Optics: rays, waves, and color','光学：光線・波・色','Lenses, interference, and polarization.','レンズ・干渉・偏光を調べます。','physics','Waves and geometry','波と幾何','OpenStax · University Physics, Volume 3','https://openstax.org/details/books/university-physics-volume-3',[
L('lens','1. Thin lens','1. 薄レンズ','Move the object and watch the image switch from real to virtual.','物体を動かし、実像と虚像の切り替わりを見ます。',[('Lens equation','レンズの式',r"\frac1f=\frac1{d_o}+\frac1{d_i}"),
  ('Magnification','倍率',r"m=-\frac{d_i}{d_o}")],'An object beyond 2f produces an inverted reduced image.','物体が2fより遠いと倒立した縮小像になります。','The thin-lens model ignores thickness and aberration.','薄レンズモデルは厚みと収差を無視します。','What happens at d_o=f?','d_o=fではどうなりますか？','The image distance diverges: rays leave parallel.','像距離が発散し、光線は平行になります。',[p('f','Focal length','焦点距離',1,5,.1,2),p('object','Object distance','物体距離',.5,10,.1,5)]),
L('interference','2. Double-slit interference','2. 二重スリット干渉','Change slit spacing and wavelength to move bright fringes across the screen.','スリット間隔と波長を変え、明線を動かします。',r'd\sin\theta=m\lambda','Bright fringes satisfy a path difference of mλ.','明線では光路差がmλです。','The small-angle screen approximation is used in the plot.','図では小角近似を使います。','What widens the fringe spacing?','縞の間隔を広げるものは？','A longer wavelength or smaller slit separation.','長い波長または小さいスリット間隔です。',[p('wavelength','Wavelength','波長',.4,1,.05,.6),p('spacing','Slit spacing','スリット間隔',.5,3,.1,1)]),
L('polarization','3. Polarization','3. 偏光','Rotate an analyzer and compare transmitted intensity with Malus’s law.','検光子を回転し、透過強度をマリュスの法則と比べます。',r'I=I_0\cos^2\theta','Crossed polarizers transmit no ideal light.','直交した偏光子は理想的には光を通しません。','Real filters have finite extinction and wavelength dependence.','実際のフィルターには有限の消光比と波長依存性があります。','Why does intensity depend on angle twice?','強度が角度の二乗に依存するのはなぜですか？','The electric-field amplitude projects once, then intensity squares amplitude.','電場振幅を一度射影し、強度が振幅の二乗になるためです。',[p('angle','Analyzer angle (degrees)','検光子角（度）',0,180,1,30),p('i0','Input intensity','入射強度',.2,1,.05,1)])])

add_expansion('thermodynamics','Thermodynamics: energy, work, and entropy','熱力学：エネルギー・仕事・エントロピー','PV paths, reversible limits, and entropy flow.','PV経路・可逆極限・エントロピーの流れを調べます。','physics','Algebra and energy','代数とエネルギー','MIT OpenCourseWare · Thermodynamics','https://ocw.mit.edu/courses/2-05-thermal-fluids-engineering-i-fall-2013/',[
L('pv','1. PV diagrams','1. PV図','Drag a piston path and see work as the signed area under the curve.','ピストン経路を動かし、曲線下の符号付き面積として仕事を見ます。',r'W=\int_{V_1}^{V_2}P\,dV','Expansion at positive pressure does work on the surroundings.','正圧での膨張は外界に仕事をします。','The path matters; work is not a state function.','仕事は状態関数ではなく経路に依存します。','Which quantity is path-dependent here?','ここで経路に依存する量は？','Work and heat, unlike internal energy.','内部エネルギーと違い、仕事と熱です。',[p('pressure','Pressure scale','圧力尺度',1,5,.1,2),p('volume','Final volume','終体積',1,5,.1,3)]),
L('thermo-entropy','2. Entropy and reversibility','2. エントロピーと可逆性','Compare a reversible ramp with an irreversible jump between two temperatures.','2つの温度間で可逆的な変化と不可逆な跳躍を比較します。',r'\Delta S=\int\frac{\delta Q_{\mathrm{rev}}}{T},\qquad\Delta S_{\mathrm{univ}}\ge0','Reversible exchange can approach zero entropy production.','可逆交換ではエントロピー生成を0に近づけられます。','A reversible process is an ideal limit, not a fast practical operation.','可逆過程は理想極限で、速い実用操作ではありません。','What direction is irreversible entropy production?','不可逆なエントロピー生成の向きは？','It is nonnegative for the universe.','宇宙全体では非負です。',[p('hot','Hot temperature','高温',300,800,10,600),p('cold','Cold temperature','低温',200,700,10,300)]),
L('equation-state','3. Equation of state','3. 状態方程式','Change amount, temperature, and volume for an ideal gas and read pressure.','物質量・温度・体積を変え、理想気体の圧力を読みます。',[r"PV=nRT"],'Doubling temperature at fixed n and V doubles pressure.','nとVを固定して温度を2倍にすると圧力も2倍です。','Real gases deviate near phase transitions and high density.','実在気体は相転移や高密度でずれます。','Which variables are intensive?','示強変数はどれですか？','Temperature and pressure; n and V scale with system size.','温度と圧力です。nとVは系の大きさに比例します。',[p('n','Amount n','物質量 n',.5,3,.1,1),p('temperature','Temperature \\(T\\)','温度 \\(T\\)',200,800,10,300),p('volume','Volume V','体積 V',.5,5,.1,2)])])

add_expansion('quantum-mechanics','Quantum mechanics: amplitudes and spin','量子力学：振幅とスピン','Wavefunctions, uncertainty, and a rotatable Bloch sphere.','波動関数・不確定性・回転できるブロッホ球を探ります。','physics','Complex numbers and waves','複素数と波','MIT OpenCourseWare · Quantum Physics II','https://ocw.mit.edu/courses/8-05-quantum-physics-ii-fall-2013/',[
L('wavefunction','1. Wavefunction density','1. 波動関数の密度','Change the wave number and inspect nodes of a particle in a box.','波数を変え、箱の中の粒子の節を調べます。',r'\psi_n(x)=\sqrt{\frac2L}\sin\frac{n\pi x}{L},\qquad\rho=|\psi|^2','The density integrates to one after normalization.','規格化後の密度の積分は1です。','The plotted state is stationary; measurement collapse is not shown.','表示は定常状態で、測定収縮は扱いません。','Where is the particle least likely?','粒子が最も見つかりにくい場所は？','At nodes where the probability density is zero.','確率密度が0の節です。',[p('n','Quantum number n','量子数 n',1,6,1,2)]),
L('uncertainty','2. Uncertainty principle','2. 不確定性原理','Compare narrow and broad Gaussian packets in position and momentum.','位置と運動量で狭い・広いガウス波束を比較します。',r'\Delta x\,\Delta p\ge\frac\hbar2','A narrower packet has a broader momentum distribution.','狭い波束は広い運動量分布を持ちます。','The plotted widths are standard deviations of an ideal Gaussian.','表示する幅は理想ガウスの標準偏差です。','What trade-off is visible?','どんなトレードオフが見えますか？','Localizing x increases spread in p.','xを局在させるとpの広がりが増えます。',[p('width','Position width','位置の幅',.2,2,.05,.7)]),
L('bloch','3. Bloch sphere','3. ブロッホ球','Rotate a qubit state in a small 3D scene; the vector tip records the amplitudes and phase.','小さな3Dシーンで量子ビット状態を回転し、ベクトル先端で振幅と位相を示します。',[r"|\psi\rangle=\cos\frac\theta2|0\rangle+e^{i\phi}\sin\frac\theta2|1\rangle"],'The poles are |0⟩ and |1⟩; the equator contains equal superpositions.','極は|0⟩と|1⟩で、赤道は等重ね合わせです。','The sphere is a state-space representation, not a particle orbit in real space.','球は状態空間の表現で、実空間の粒子軌道ではありません。','What does azimuth encode?','方位角は何を表しますか？','The relative phase between the basis amplitudes.','基底振幅の相対位相です。',[p('theta','Polar angle (degrees)','極角（度）',0,180,1,60),p('phi','Azimuth (degrees)','方位角（度）',-180,180,1,45)])])


add_expansion('complex-analysis','Complex analysis: maps, residues, and harmonic fields','複素解析：写像・留数・調和場',r"""A function of a complex variable is holomorphic when it has a complex derivative \(f'(z)=\lim_{h\to0}(f(z+h)-f(z))/h\), the same whichever direction \(h\) approaches \(0\) from. That single requirement is far stronger than real differentiability. It forces the Cauchy–Riemann equations \(u_x=v_y,\ u_y=-v_x\) on \(f=u+iv\), so \(f\) acts near each point as a rotation and scaling, which makes it conformal, and its real and imaginary parts are harmonic.

It makes integrals round closed curves vanish (Cauchy's theorem), so that the values of \(f\) inside a circle are determined by its values on the circle (Cauchy's integral formula), and from that formula follow infinite differentiability, convergent power series, Liouville's theorem and the fundamental theorem of algebra.

Near an isolated singularity \(f\) has a Laurent series, whose coefficient \(a_{-1}\), the residue, is all that survives integration round the point. Counting residues computes integrals of real functions that resist every real method, and counting zeros and poles through the winding of \(f(\gamma)\) (the argument principle and Rouché's theorem) locates roots without solving for them.

The experiments map grids, integrate round poles, draw harmonic conjugates, recover a function from its boundary values, wind the image of a circle and evaluate real integrals on a semicircle.""",r"""複素変数の関数が正則であるとは、複素微分 \(f'(z)=\lim_{h\to0}(f(z+h)-f(z))/h\) が存在し、\(h\) がどの方向から \(0\) に近づいても同じ値になることです。この1つの条件は実の微分可能性よりはるかに強く、\(f=u+iv\) にコーシー・リーマン方程式 \(u_x=v_y,\ u_y=-v_x\) を課します。そのため \(f\) は各点の近くで回転と拡大縮小として働いて等角になり、実部と虚部は調和関数になります。

閉曲線のまわりの積分は \(0\) になり（コーシーの定理）、円の内側での \(f\) の値は円の上の値で決まります（コーシーの積分公式）。この公式から、無限回微分可能性、収束するべき級数、リウヴィルの定理、代数学の基本定理が導かれます。

孤立特異点の近くでは \(f\) はローラン級数をもち、その係数 \(a_{-1}\)、つまり留数だけが、その点のまわりの積分で生き残ります。留数を数えるとどんな実の方法でも手ごわい実関数の積分が計算でき、\(f(\gamma)\) の回転を通して零点と極を数える偏角の原理とルーシェの定理を使えば、方程式を解かずに根の位置がわかります。

ここでの実験では、格子を写し、極のまわりで積分し、共役調和関数を描き、境界の値から関数を復元し、円の像を巻きつけ、半円の上で実積分を計算します。""",'analysis','Calculus of several variables, complex numbers and power series; line integrals','多変数の微積分、複素数とべき級数、線積分','MIT OpenCourseWare · Complex Variables with Applications','https://ocw.mit.edu/courses/18-04-complex-variables-with-applications-spring-2018/',[
L('conformal','1. Conformal maps','1. 等角写像',
 r"""A holomorphic function is, to first order at each point, multiplication by a complex number: \(f(z_0+h)\approx f(z_0)+f'(z_0)h\). Multiplying by \(f'(z_0)=re^{i\theta}\) scales every small vector by \(r=|f'(z_0)|\) and turns it by \(\theta=\arg f'(z_0)\), the same for all directions. Two curves crossing at \(z_0\) at some angle therefore have images crossing at the same angle, with the same orientation: \(f\) is conformal wherever \(f'\neq0\).

Try: Drag the point \(z_0\) and compare the two gold arcs: the angle is the same before and after, except at \(0\).

Conversely, a map of the plane that preserves angles and orientation, and is differentiable in the real sense, satisfies the Cauchy–Riemann equations and is holomorphic. The experiment applies \(w=z^k\) to a grid of horizontal and vertical lines and to two short curves through a point \(z_0\) that you drag. The grid lines meet at right angles, and so do their curved images; the two probe curves meet at the angle set by the slider, and the gold arcs measure the angle before and after.

Where \(f'(z_0)=0\) conformality fails in a definite way: near a zero of order \(m\) of \(f'\) the map behaves like \(z^{m+1}\) and multiplies angles by \(m+1\), so at \(z_0=0\) the map \(z^k\) multiplies every angle by \(k\).

Conformal maps are the reason complex analysis solves two-dimensional physics: a harmonic function stays harmonic when composed with a conformal map, so a problem in a complicated region can be carried to a disc or a half-plane, solved there, and carried back.""",
 r"""正則関数は各点で1次の近似として複素数の掛け算です。\(f(z_0+h)\approx f(z_0)+f'(z_0)h\) で、\(f'(z_0)=re^{i\theta}\) を掛けると、小さなベクトルはどれも \(r=|f'(z_0)|\) 倍に伸び、\(\theta=\arg f'(z_0)\) だけ回ります。どの方向でも同じです。したがって \(z_0\) である角度で交わる2本の曲線の像は、同じ角度で、同じ向きに交わります。\(f'\neq0\) のところでは \(f\) は等角です。

試す：点 \(z_0\) をドラッグし、二つの金色の弧を比べてください。\(0\) を除き、角度は写す前と後で同じです。

逆に、平面の写像が角度と向きを保ち実の意味で微分可能なら、コーシー・リーマン方程式を満たし正則です。実験では \(w=z^k\) を水平線と垂直線の格子と、ドラッグできる点 \(z_0\) を通る2本の短い曲線に適用します。格子の線は直角に交わり、曲がった像も直角に交わります。2本の調べる曲線はスライダーで決めた角度で交わり、金色の弧が写像の前後の角度を測ります。

\(f'(z_0)=0\) のところでは等角性ははっきりした形で崩れます。\(f'\) の \(m\) 位の零点の近くでは写像は \(z^{m+1}\) のように振る舞い、角度を \(m+1\) 倍にするので、\(z_0=0\) で写像 \(z^k\) はすべての角度を \(k\) 倍にします。

複素解析が2次元の物理を解けるのは等角写像のおかげです。調和関数は等角写像と合成しても調和なので、複雑な領域での問題を円板や半平面に運んで解き、また戻すことができます。""",
 [('Linear approximation','1次近似',r"f(z_0+h)\approx f(z_0)+f'(z_0)\,h"),
  ('Angles are preserved','角度が保たれる条件',r"\begin{aligned}&f'(z_0)=re^{i\theta}\neq0\\&\quad\Longrightarrow\ \text{angles at }z_0\text{ are preserved}\end{aligned}"),
  ('Power map','べき写像',r"f(z)=z^k:\ f'(z_0)=kz_0^{k-1}")],
 r"For \(w=z^2\) at \(z_0=0.8+0.5i\), \(f'(z_0)=1.6+1.0i\), so small vectors are stretched by \(|f'|=\sqrt{3.56}\approx1.887\) and turned by \(\arg f'\approx32.0^\circ\); a \(60^\circ\) crossing stays \(60^\circ\). At \(z_0=0\) the positive real axis and the positive imaginary axis, at \(90^\circ\), map to the positive and negative real axes, at \(180^\circ\).",
 r"\(w=z^2\) で \(z_0=0.8+0.5i\) のとき \(f'(z_0)=1.6+1.0i\) なので、小さなベクトルは \(|f'|=\sqrt{3.56}\approx1.887\) 倍に伸び、\(\arg f'\approx32.0^\circ\) だけ回ります。\(60^\circ\) の交わりは \(60^\circ\) のままです。\(z_0=0\) では、\(90^\circ\) をなす正の実軸と正の虚軸が、\(180^\circ\) をなす正と負の実軸に写ります。",
 r"Conformal means angle-preserving, not length-preserving: the scale factor \(|f'(z)|\) varies from point to point, so large shapes are distorted even though small angles are kept. The map is not conformal at \(z=0\), where the derivative vanishes.",
 r"等角とは角度を保つという意味で、長さを保つという意味ではありません。拡大率 \(|f'(z)|\) は点ごとに変わるので、小さな角度は保たれても大きな図形はゆがみます。導関数が \(0\) になる \(z=0\) では写像は等角ではありません。",
 'What does the derivative control?','導関数は何を決めますか？',
 r"Its modulus \(|f'(z_0)|\) scales lengths near \(z_0\) and its argument rotates every direction by the same angle.",r"絶対値 \(|f'(z_0)|\) が \(z_0\) の近くの長さの倍率を、偏角がすべての方向を同じ角度だけ回す回転を決めます。",
 [['power',r'Map \(w=z^k\)',r'写像 \(w=z^k\)',1,4,1,2,[[r'\(z\)',r'\(z\)'],[r'\(z^2\)',r'\(z^2\)'],[r'\(z^3\)',r'\(z^3\)'],[r'\(z^4\)',r'\(z^4\)']]],p('angle','Angle between the curves (degrees)','曲線の間の角度（度）',10,170,5,60)]),
L('residue','2. Residues around a pole','2. 極のまわりの留数',
 r"""Near an isolated singularity \(z_k\) a holomorphic function has a Laurent series \(f(z)=\sum_{n=-\infty}^{\infty}a_n(z-z_k)^n\), and integrating term by term round a small circle kills every term except one: \(\oint(z-z_k)^n\,dz=0\) for \(n\neq-1\) and \(2\pi i\) for \(n=-1\). The surviving coefficient \(a_{-1}=\operatorname{Res}(f;z_k)\) is the residue.

Try: Drag the center of the circular contour, change its radius and move the pole \(a\), or press Play to walk the contour.

Combined with Cauchy's theorem, which lets a contour be deformed freely through regions where \(f\) is holomorphic, this gives the residue theorem: the integral round a positively oriented closed curve is \(2\pi i\) times the sum of the residues inside. Residues are usually computed without the series: at a simple pole \(\operatorname{Res}=\lim_{z\to z_k}(z-z_k)f(z)\), so for \(g/h\) with \(h(z_k)=0\neq h'(z_k)\) it is \(g(z_k)/h'(z_k)\), and at a pole of order \(m\) it is \(\frac1{(m-1)!}\lim\frac{d^{m-1}}{dz^{m-1}}[(z-z_k)^mf(z)]\).

The function here, \(f(z)=1/(z-a)+2/(z-b)\), has residue \(1\) at \(a\) and \(2\) at \(b\). The surface is \(\log|f|\) over the plane, colored by the phase of \(f\): each pole rises as a tower and the zero of \(f\) sinks as a pit. The right panel traces the integral accumulated along the way: it returns to \(0\) when no pole is enclosed, ends at \(2\pi i\) times the enclosed residues otherwise, and jumps when a pole crosses the contour.""",
 r"""孤立特異点 \(z_k\) の近くでは、正則関数はローラン級数 \(f(z)=\sum_{n=-\infty}^{\infty}a_n(z-z_k)^n\) をもち、小さな円のまわりで項別に積分すると1つの項を除いてすべて消えます。\(n\neq-1\) なら \(\oint(z-z_k)^n\,dz=0\)、\(n=-1\) なら \(2\pi i\) です。生き残る係数 \(a_{-1}=\operatorname{Res}(f;z_k)\) が留数です。

試す：円形の経路の中心をドラッグし、半径と極 \(a\) の位置を変えてください。再生を押すと経路を一周します。

\(f\) が正則な領域では経路を自由に変形してよいというコーシーの定理と組み合わせると留数定理が得られます。正の向きの閉曲線のまわりの積分は、内部の留数の和の \(2\pi i\) 倍です。留数はふつう級数を使わずに計算します。単純極では \(\operatorname{Res}=\lim_{z\to z_k}(z-z_k)f(z)\) なので、\(h(z_k)=0\neq h'(z_k)\) となる \(g/h\) では \(g(z_k)/h'(z_k)\) です。\(m\) 位の極では \(\frac1{(m-1)!}\lim\frac{d^{m-1}}{dz^{m-1}}[(z-z_k)^mf(z)]\) です。

ここでの関数 \(f(z)=1/(z-a)+2/(z-b)\) は \(a\) で留数 \(1\)、\(b\) で留数 \(2\) をもちます。曲面は平面の上の \(\log|f|\) で、\(f\) の偏角で色を付けています。極は塔のようにそびえ、\(f\) の零点は穴のように沈みます。右の図は経路に沿って積み上がる積分を描きます。極を囲まなければ \(0\) に戻り、囲めば囲んだ留数の和の \(2\pi i\) 倍で終わり、極が経路を横切ると値が跳びます。""",
 [('Residue theorem','留数定理',r"\oint_\gamma f(z)\,dz=2\pi i\sum_{z_k\text{ inside }\gamma}\operatorname{Res}(f;z_k)"),
  ('Residue','留数',r"\begin{aligned}&\operatorname{Res}(f;z_k)=a_{-1}\\&\quad{}=\lim_{z\to z_k}(z-z_k)f(z)\ \text{(simple pole)}\end{aligned}")],
 r"With the circle of radius \(1\) centered at \(0\) and \(a=0.4\), only \(a\) is inside (\(|b|=0.9\sqrt2\approx1.27\)), so \(\oint f\,dz=2\pi i\approx6.283i\). Enlarging the radius past \(1.27\) takes in \(b\) too and the integral jumps to \(2\pi i(1+2)=6\pi i\approx18.85i\). For \(f=e^z/(z^2+1)\), the residue at \(i\) is \(e^i/(2i)\).",
 r"中心 \(0\)、半径 \(1\) の円で \(a=0.4\) のとき、内部にあるのは \(a\) だけ（\(|b|=0.9\sqrt2\approx1.27\)）なので、\(\oint f\,dz=2\pi i\approx6.283i\) です。半径を \(1.27\) より大きくすると \(b\) も入り、積分は \(2\pi i(1+2)=6\pi i\approx18.85i\) に跳びます。\(f=e^z/(z^2+1)\) なら \(i\) での留数は \(e^i/(2i)\) です。",
 r"The contour must avoid poles and be positively oriented (interior on the left) for this sign convention. The surface heights are compressed near the poles, where \(\log|f|\to\infty\).",
 r"この符号規約では、経路は極を避け、正の向き（内部が左側）とします。極の近くでは \(\log|f|\to\infty\) なので、曲面の高さを圧縮しています。",
 'What changes when the pole crosses the contour?','極が経路を横切ると何が変わりますか？',
 r"The enclosed residue sum changes discontinuously, so the integral jumps by \(2\pi i\) times that pole's residue.",r"内部の留数の和が不連続に変わるので、積分はその極の留数の \(2\pi i\) 倍だけ跳びます。",
 [p('radius',r'Contour radius \(r\)',r'経路の半径 \(r\)',.3,2,.05,1),p('pole',r'Position of the pole \(a\) on the real axis',r'実軸上の極 \(a\) の位置',-1.8,1.8,.05,.4),p('cx','Center of the contour, real part','経路の中心の実部',-1.8,1.8,.05,0),p('cy','Center of the contour, imaginary part','経路の中心の虚部',-1.8,1.8,.05,0)]),
L('harmonic','3. Harmonic conjugates','3. 共役調和関数',
 r"""If \(f=u+iv\) is holomorphic, the Cauchy–Riemann equations \(u_x=v_y\), \(u_y=-v_x\) give \(u_{xx}+u_{yy}=v_{yx}-v_{xy}=0\): the real and imaginary parts are harmonic, and \(v\) is a harmonic conjugate of \(u\). The equations also say that \(\nabla v\) is \(\nabla u\) turned by \(90^\circ\), so the level curves of \(u\) and of \(v\) cross at right angles wherever \(f'\neq0\), and both gradients have length \(|f'|\).

Try: Drag the probe and compare the average on the gold ring with the value at its center.

This is the geometry behind two-dimensional potential flow and electrostatics: if \(u\) is a potential, the level curves of \(v\) are the field lines or streamlines.

Harmonic functions have two characteristic properties. The mean value property: \(u(z_0)\) equals the average of \(u\) over any circle centered at \(z_0\) inside the domain, which is the real part of Cauchy's integral formula. And the maximum principle that follows from it: a nonconstant harmonic function has no local maximum or minimum inside its domain, only saddles and slopes, so its extremes on a closed region are on the boundary.

Conversely, on a simply connected domain every harmonic \(u\) has a conjugate, found by integrating \(dv=-u_y\,dx+u_x\,dy\); on a domain with a hole it may not, as \(u=\ln|z|\) on the punctured plane shows, whose conjugate \(\arg z\) is multivalued. The surface is the graph of \(u=\operatorname{Re}(e^{i\varphi}f)\) with the level curves of \(u\) (blue) and \(v\) (orange) drawn on it; the gold ring shows the average. Drag the probe; choose \(1/z\) and enclose its pole to watch the mean value property fail.""",
 r"""\(f=u+iv\) が正則なら、コーシー・リーマン方程式 \(u_x=v_y\)、\(u_y=-v_x\) から \(u_{xx}+u_{yy}=v_{yx}-v_{xy}=0\) が得られます。実部と虚部は調和で、\(v\) は \(u\) の共役調和関数です。この方程式は \(\nabla v\) が \(\nabla u\) を \(90^\circ\) 回したものであることも述べているので、\(f'\neq0\) のところでは \(u\) と \(v\) の等高線は直角に交わり、2つの勾配の長さはどちらも \(|f'|\) です。

試す：調べる点をドラッグし、金色の輪の上の平均と中心での値を比べてください。

これが2次元のポテンシャル流と静電気学の背後にある幾何です。\(u\) をポテンシャルとすると、\(v\) の等高線が力線や流線になります。

調和関数には2つの特徴的な性質があります。平均値の性質：\(u(z_0)\) は、領域内にある \(z_0\) を中心とするどの円の上の \(u\) の平均にも等しくなります。これはコーシーの積分公式の実部です。そこから従う最大値原理：定数でない調和関数は領域の内部に極大も極小ももたず、鞍と斜面だけをもつので、閉じた領域での最大と最小は境界にあります。

逆に、単連結な領域ではどの調和関数 \(u\) も共役をもち、\(dv=-u_y\,dx+u_x\,dy\) を積分して求められます。穴のある領域ではもたないこともあり、穴のあいた平面上の \(u=\ln|z|\) がその例で、その共役 \(\arg z\) は多価です。曲面は \(u=\operatorname{Re}(e^{i\varphi}f)\) のグラフで、その上に \(u\)（青）と \(v\)（橙）の等高線を描いています。金色の輪が平均を示します。調べる点をドラッグしてください。\(1/z\) を選んでその極を囲むと、平均値の性質が破れる様子が見られます。""",
 [('Cauchy–Riemann equations','コーシー・リーマン方程式',r"\begin{aligned}&u_x=v_y,\quad u_y=-v_x\\&\quad\Longrightarrow\quad \Delta u=\Delta v=0\end{aligned}"),
  ('Gradients','勾配',r"\begin{aligned}\nabla u\cdot\nabla v&=0\\|\nabla u|&=|\nabla v|=|f'|\end{aligned}"),
  ('Mean value property','平均値の性質',r"u(z_0)=\frac1{2\pi}\int_0^{2\pi}u(z_0+re^{i\theta})\,d\theta")],
 r"The real and imaginary parts of \(z^2\) are \(u=x^2-y^2\) and \(v=2xy\), hyperbolas crossing at right angles. At \(z_0=0.9+0.6i\), \(\nabla u=(2x,-2y)=(1.8,-1.2)\) and \(\nabla v=(2y,2x)=(1.2,1.8)\): their dot product is \(0\) and both have length \(2|z_0|\approx2.163\). The average of \(u\) over any circle about \(z_0\) is \(u(z_0)=0.81-0.36=0.45\).",
 r"\(z^2\) の実部と虚部は \(u=x^2-y^2\) と \(v=2xy\) で、直角に交わる双曲線です。\(z_0=0.9+0.6i\) では \(\nabla u=(2x,-2y)=(1.8,-1.2)\)、\(\nabla v=(2y,2x)=(1.2,1.8)\) で、内積は \(0\)、長さはどちらも \(2|z_0|\approx2.163\) です。\(z_0\) のまわりのどの円の上の \(u\) の平均も \(u(z_0)=0.81-0.36=0.45\) です。",
 r"Orthogonality holds for regular level curves, away from critical points where \(f'=0\); at a critical point of order \(m\) the level curves of \(u\) cross at angles \(\pi/(m+1)\). Heights are compressed where \(|u|\) is large.",
 r"直交性は \(f'=0\) となる臨界点を除く正則な等高線についての性質です。\(m\) 位の臨界点では \(u\) の等高線は角度 \(\pi/(m+1)\) で交わります。\(|u|\) の大きいところでは高さを圧縮しています。",
 'Why are the two families of level curves orthogonal?','2つの等高線の族が直交するのはなぜですか？',
 r"The Cauchy–Riemann equations make \(\nabla v=(-u_y,u_x)\), which is \(\nabla u\) rotated by \(90^\circ\), and level curves are perpendicular to their gradients.",r"コーシー・リーマン方程式により \(\nabla v=(-u_y,u_x)\) で、これは \(\nabla u\) を \(90^\circ\) 回したものであり、等高線は勾配に垂直だからです。",
 [['fn','Function','関数',0,3,1,0,[[r'\(z^2\)',r'\(z^2\)'],[r'\(z^3\)',r'\(z^3\)'],[r'\(e^z\)',r'\(e^z\)'],[r'\(1/z\)',r'\(1/z\)']]],p('phase',r'Phase angle \(\varphi\) (degrees)',r'位相角 \(\varphi\)（度）',0,180,5,30),p('px',r'Probe \(x\)',r'調べる点の \(x\)',-1.9,1.9,.05,.9),p('py',r'Probe \(y\)',r'調べる点の \(y\)',-1.9,1.9,.05,.6)]),
L('ca-cauchy',"4. Cauchy's integral formula and Liouville's theorem","4. コーシーの積分公式とリウヴィルの定理",
 r"""Cauchy's theorem says that if \(f\) is holomorphic on and inside a closed curve \(\gamma\), then \(\oint_\gamma f\,dz=0\). The proof sketch: by Green's theorem \(\oint(u+iv)(dx+i\,dy)=\iint\big[(-v_x-u_y)+i(u_x-v_y)\big]dx\,dy\), and both brackets vanish by Cauchy–Riemann (Goursat removed the assumption that \(f'\) is continuous).

Try: Drag \(z_0\) across the circle \(|z|=R\) and watch the integral give \(f(z_0)\) inside and \(0\) outside.

Apply it to \(f(z)/(z-z_0)\) on the region between \(\gamma\) and a tiny circle round \(z_0\): the integral over \(\gamma\) equals the integral over the tiny circle, which tends to \(2\pi i\,f(z_0)\) as the circle shrinks. That is the integral formula \(f(z_0)=\frac1{2\pi i}\oint\frac{f(z)}{z-z_0}dz\): the values inside a circle are fixed by the values on it.

Differentiating under the integral gives \(f^{(n)}(z_0)=\frac{n!}{2\pi i}\oint\frac{f(z)}{(z-z_0)^{n+1}}dz\), so a holomorphic function is infinitely differentiable, and expanding \(1/(z-z_0)\) as a geometric series gives a convergent Taylor series. Bounding the integral by its length times its maximum gives the Cauchy estimates \(|f^{(n)}(z_0)|\le n!\,M(R)/R^n\), where \(M(R)\) is the maximum of \(|f|\) on the circle of radius \(R\).

If \(f\) is entire and bounded by \(M\), then \(|f'(z_0)|\le M/R\) for every \(R\), so \(f'\equiv0\): Liouville's theorem, bounded entire functions are constant. The fundamental theorem of algebra follows at once: if a polynomial \(p\) of degree at least \(1\) had no zero, \(1/p\) would be entire and tend to \(0\) at infinity, hence bounded, hence constant, which is absurd. In the experiment the integral is computed numerically round \(|z|=R\); drag \(z_0\) inside and outside, and compare the Cauchy bound with the true derivative as \(R\) varies.""",
 r"""コーシーの定理は、\(f\) が閉曲線 \(\gamma\) の上と内部で正則なら \(\oint_\gamma f\,dz=0\) であることを述べます。証明の概略：グリーンの定理により \(\oint(u+iv)(dx+i\,dy)=\iint\big[(-v_x-u_y)+i(u_x-v_y)\big]dx\,dy\) で、コーシー・リーマン方程式により2つの角括弧はどちらも \(0\) になります（グルサは \(f'\) が連続という仮定を取り除きました）。

試す：\(z_0\) を円 \(|z|=R\) の内から外へドラッグし、積分が内側では \(f(z_0)\)、外側では \(0\) になることを確かめてください。

これを \(\gamma\) と \(z_0\) を囲む小さな円の間の領域で \(f(z)/(z-z_0)\) に適用すると、\(\gamma\) 上の積分は小さな円の上の積分に等しく、円を縮めるとそれは \(2\pi i\,f(z_0)\) に近づきます。これが積分公式 \(f(z_0)=\frac1{2\pi i}\oint\frac{f(z)}{z-z_0}dz\) で、円の内側の値は円の上の値で決まります。

積分記号の下で微分すると \(f^{(n)}(z_0)=\frac{n!}{2\pi i}\oint\frac{f(z)}{(z-z_0)^{n+1}}dz\) が得られるので、正則関数は無限回微分可能で、\(1/(z-z_0)\) を等比級数に展開すると収束するテイラー級数が得られます。積分を長さと最大値の積で抑えると、コーシーの評価 \(|f^{(n)}(z_0)|\le n!\,M(R)/R^n\) が得られます。\(M(R)\) は半径 \(R\) の円の上での \(|f|\) の最大値です。

\(f\) が整関数で \(M\) で抑えられるなら、すべての \(R\) について \(|f'(z_0)|\le M/R\) なので \(f'\equiv0\) です。これがリウヴィルの定理で、有界な整関数は定数です。代数学の基本定理はすぐに従います。次数 \(1\) 以上の多項式 \(p\) が零点をもたないとすると、\(1/p\) は整関数で無限遠で \(0\) に近づくので有界、したがって定数となり、矛盾します。実験では \(|z|=R\) のまわりの積分を数値的に計算します。\(z_0\) を円の内外へドラッグし、\(R\) を変えながらコーシーの上界と本当の導関数を比べてください。""",
 [('Integral formula','積分公式',r"\begin{aligned}&f^{(n)}(z_0)=\frac{n!}{2\pi i}\oint_{|z|=R}\frac{f(z)}{(z-z_0)^{n+1}}\,dz\\&\quad(|z_0|<R)\end{aligned}"),
  ('Cauchy estimate','コーシーの評価',r"|f^{(n)}(0)|\le\frac{n!\,M(R)}{R^n}"),
  ('Maximum on the circle','円周上の最大値',r"M(R)=\max_{|z|=R}|f(z)|")],
 r"For \(f=e^z\) and \(n=2\), \(M(R)=e^R\), so \(|f''(0)|\le2e^R/R^2\). This bound is smallest at \(R=2\), where it equals \(e^2/2\approx3.69\), against the true value \(1\). With \(z_0=0.5+0.3i\) inside the circle \(|z|=1.2\), the integral returns \(e^{z_0}\approx1.575+0.487i\) to many digits; with \(z_0\) outside it returns \(0\).",
 r"\(f=e^z\)、\(n=2\) では \(M(R)=e^R\) なので \(|f''(0)|\le2e^R/R^2\) です。この上界は \(R=2\) で最小になり、\(e^2/2\approx3.69\) で、本当の値は \(1\) です。円 \(|z|=1.2\) の内側の \(z_0=0.5+0.3i\) では積分は \(e^{z_0}\approx1.575+0.487i\) を何桁も正しく返し、\(z_0\) が外側なら \(0\) を返します。",
 r"The formula needs \(f\) holomorphic on and inside the whole contour; with \(z_0\) on the circle the integral diverges. Liouville needs boundedness on the whole plane: \(\sin z\) is bounded on the real line but grows like \(e^{|\operatorname{Im}z|}/2\) off it.",
 r"この公式には、経路全体の上と内部で \(f\) が正則であることが必要です。\(z_0\) が円の上にあると積分は発散します。リウヴィルの定理には平面全体での有界性が必要です。\(\sin z\) は実軸上では有界ですが、実軸を離れると \(e^{|\operatorname{Im}z|}/2\) のように増大します。",
 r'Why must a nonconstant polynomial have a zero?',r'定数でない多項式が零点をもたなければならないのはなぜですか？',
 r"If it had none, \(1/p\) would be entire and tend to \(0\) as \(|z|\to\infty\), hence bounded; by Liouville it would be constant, so \(p\) would be constant.",r"零点がなければ \(1/p\) は整関数で、\(|z|\to\infty\) で \(0\) に近づくので有界です。リウヴィルの定理によりそれは定数となり、\(p\) も定数になってしまうからです。",
 [['fn',r'Function \(f\)',r'関数 \(f\)',0,2,1,0,[[r'\(e^z\)',r'\(e^z\)'],[r'\(z^3-z+1\)',r'\(z^3-z+1\)'],[r'\(\sin z\)',r'\(\sin z\)']]],['order',r'Derivative \(f^{(n)}\)',r'導関数 \(f^{(n)}\)',0,2,1,0,[[r'\(f\)',r'\(f\)'],[r"\(f'\)",r"\(f'\)"],[r"\(f''\)",r"\(f''\)"]]],p('radius',r'Radius \(R\)',r'半径 \(R\)',.4,1.8,.05,1.2),p('zx',r'\(\operatorname{Re}z_0\)',r'\(\operatorname{Re}z_0\)',-1.8,1.8,.05,.5),p('zy',r'\(\operatorname{Im}z_0\)',r'\(\operatorname{Im}z_0\)',-1.8,1.8,.05,.3)]),
L('ca-argument','5. Laurent series, the argument principle and Rouché','5. ローラン級数・偏角の原理・ルーシェの定理',
 r"""An isolated singularity \(z_k\) of \(f\) is classified by its Laurent series \(f(z)=\sum_{n\in\mathbb Z}a_n(z-z_k)^n\), valid in a punctured disc. If no negative powers occur the singularity is removable (\(\sin z/z\) at \(0\)); if finitely many do, with \(a_{-m}\neq0\) the lowest, it is a pole of order \(m\), and \(|f|\to\infty\) there; if infinitely many do, it is essential (\(e^{1/z}\) at \(0\)), and by the Casorati–Weierstrass theorem \(f\) comes arbitrarily close to every complex value near it.

Try: Drag the zeros and the pole in and out of the circle and count how often the image curve winds round \(0\).

On the modulus surface \(|f|\) a pole is a tower and a zero a pit, and there are no other peaks: by the maximum modulus principle \(|f|\) has no local maximum where \(f\) is holomorphic.

Zeros and poles can be counted from the boundary. If \(f\) is meromorphic inside a closed curve \(\gamma\) with no zeros or poles on it, the logarithmic derivative \(f'/f\) has residue \(m\) at a zero of order \(m\) and \(-m\) at a pole of order \(m\), so \(\frac1{2\pi i}\oint_\gamma\frac{f'}{f}dz=N-P\), counted with multiplicity. The left side is the change in \(\arg f\) along \(\gamma\) divided by \(2\pi\): the number of times the image curve \(f(\gamma)\) winds round \(0\).

Rouché's theorem turns this into a comparison: if \(|f-g|<|g|\) on \(\gamma\), then \(f\) and \(g\) have the same \(N-P\) inside, because \(f/g\) stays in the disc of radius \(1\) about \(1\) and so cannot wind round \(0\). Here \(f=(z-a)(z-b)(z-c)/(z-p)\). Drag the zeros and the pole, resize the circle with the gold bead, and compare the winding with the count inside and with Rouché's test against \(g=z^{N_{\rm tot}-P_{\rm tot}}\).""",
 r"""\(f\) の孤立特異点 \(z_k\) は、穴あき円板で成り立つローラン級数 \(f(z)=\sum_{n\in\mathbb Z}a_n(z-z_k)^n\) によって分類されます。負のべきが現れなければ除去可能特異点（\(0\) での \(\sin z/z\)）、有限個現れて最も低いものが \(a_{-m}\neq0\) なら \(m\) 位の極で、そこでは \(|f|\to\infty\) です。無限個現れれば真性特異点（\(0\) での \(e^{1/z}\)）で、カゾラーティ・ワイエルシュトラスの定理により、その近くで \(f\) はあらゆる複素数にいくらでも近い値をとります。

試す：零点と極を円の内外へドラッグし、像の曲線が \(0\) のまわりを何回まわるか数えてください。

絶対値の曲面 \(|f|\) の上では極は塔、零点は穴で、ほかに山頂はありません。最大値の原理により、\(f\) が正則なところでは \(|f|\) は極大をもたないからです。

零点と極は境界から数えられます。\(f\) が閉曲線 \(\gamma\) の内部で有理型で、\(\gamma\) 上に零点も極もないとき、対数微分 \(f'/f\) は \(m\) 位の零点で留数 \(m\)、\(m\) 位の極で留数 \(-m\) をもつので、重複度を込めて \(\frac1{2\pi i}\oint_\gamma\frac{f'}{f}dz=N-P\) です。左辺は \(\gamma\) に沿った \(\arg f\) の変化を \(2\pi\) で割ったもので、像の曲線 \(f(\gamma)\) が \(0\) のまわりを回る回数です。

ルーシェの定理はこれを比較の形にします。\(\gamma\) 上で \(|f-g|<|g|\) なら、\(f/g\) は \(1\) を中心とする半径 \(1\) の円板の中にとどまって \(0\) のまわりを回れないので、\(f\) と \(g\) の内部の \(N-P\) は等しくなります。ここでは \(f=(z-a)(z-b)(z-c)/(z-p)\) です。零点と極をドラッグし、金色の玉で円の大きさを変え、回転数を内部の個数や、\(g=z^{N_{\rm 全}-P_{\rm 全}}\) とのルーシェの判定と比べてください。""",
 [('Argument principle','偏角の原理',r"\frac1{2\pi i}\oint_\gamma\frac{f'(z)}{f(z)}\,dz=N-P=\frac{\Delta_\gamma\arg f}{2\pi}"),
  ("Rouché's theorem",'ルーシェの定理',r"\begin{aligned}&|f-g|<|g|\ \text{on}\ \gamma\\&\quad\Longrightarrow\ N_f-P_f=N_g-P_g\end{aligned}")],
 r"To count the roots of \(z^5+3z+1\) in \(|z|<1\), compare with \(g=3z\): on \(|z|=1\), \(|z^5+1|\le2<3=|3z|\), so there is exactly one root inside, like \(3z\). On \(|z|=2\), compare with \(g=z^5\): \(|3z+1|\le7<32\), so all five roots lie in \(|z|<2\). In the experiment, with the default zeros and pole and \(R=1.3\), three zeros and the pole are inside and \(f(\gamma)\) winds twice round \(0\).",
 r"\(|z|<1\) にある \(z^5+3z+1\) の根を数えるには \(g=3z\) と比べます。\(|z|=1\) では \(|z^5+1|\le2<3=|3z|\) なので、\(3z\) と同じく内部にちょうど1つの根があります。\(|z|=2\) では \(g=z^5\) と比べて \(|3z+1|\le7<32\) なので、5つの根はすべて \(|z|<2\) にあります。実験の初期設定の零点と極で \(R=1.3\) とすると、内部には3つの零点と極があり、\(f(\gamma)\) は \(0\) のまわりを2回まわります。",
 r"Multiplicities count: a double zero adds two turns. The contour must avoid zeros and poles, and Rouché's inequality must be strict at every point of \(\gamma\). The surface height is \(\log|f|\), compressed at both ends.",
 r"重複度も数えます。2重の零点は2回転を加えます。経路は零点と極を避けなければならず、ルーシェの不等式は \(\gamma\) のすべての点で厳密に成り立たなければなりません。曲面の高さは \(\log|f|\) で、両端で圧縮しています。",
 r'What does the winding number of \(f(\gamma)\) round \(0\) count?',r'\(f(\gamma)\) が \(0\) のまわりを回る回数は何を数えていますか？',
 r"The number of zeros minus the number of poles of \(f\) inside \(\gamma\), each counted with its multiplicity.",r"\(\gamma\) の内部にある \(f\) の零点の個数から極の個数を引いたもので、それぞれ重複度を込めて数えます。",
 [p('R',r'Radius \(R\) of the contour',r'経路の半径 \(R\)',.2,2.2,.05,1.3),['poles','Pole','極',0,1,1,1,[['none','なし'],[r'at \(p\)',r'\(p\) に1つ']]]]),
L('ca-real','6. Real integrals by contour integration','6. 複素積分による実積分',
 r"""Many real integrals that have no elementary antiderivative are easy with residues. The standard move for \(\int_{-\infty}^{\infty}f(x)\,dx\): close the segment \([-R,R]\) with the upper semicircle \(C_R\) of radius \(R\). By the residue theorem, \(\int_{-R}^{R}f(x)\,dx+\int_{C_R}f(z)\,dz=2\pi i\sum\operatorname{Res}\) over the poles in the upper half plane, for every \(R\) beyond them. If the arc integral tends to \(0\), the real integral equals the residue sum.

Try: Increase \(R\) and watch the arc integral fade while the sum of the two integrals stays the same.

The ML estimate bounds the arc by its length \(\pi R\) times the maximum of \(|f|\) on it, which suffices when \(f\) decays faster than \(1/R\): for \(1/(1+x^2)\) the bound is \(\pi R/(R^2-1)\to0\), and the residue at \(i\) is \(1/(2i)\), so the integral is \(2\pi i\cdot\frac1{2i}=\pi\). For \(1/(1+x^4)\) the poles inside are \(e^{i\pi/4}\) and \(e^{3i\pi/4}\), with residues \(1/(4z^3)=-z/4\), and the integral is \(\pi/\sqrt2\).

Fourier-type integrals need more care: \(\int\frac{\cos kx}{1+x^2}dx\) is the real part of \(\int\frac{e^{ikx}}{1+x^2}dx\), and \(e^{ikz}\) is small in the upper half plane, \(|e^{ikz}|=e^{-k\operatorname{Im}z}\), so Jordan's lemma kills the arc even though the ML bound alone would not suffice for slower integrands; the residue at \(i\) is \(e^{-k}/(2i)\), giving \(\pi e^{-k}\). A double pole, as in \(1/(1+x^2)^2\), needs the derivative formula: the residue at \(i\) is \(\frac{d}{dz}(z+i)^{-2}\big|_{z=i}=-2(2i)^{-3}=\frac1{4i}\), giving \(\pi/2\). The right panel shows the segment and arc integrals against \(R\); their sum is constant, and the arc fades.""",
 r"""初等的な原始関数をもたない多くの実積分が、留数を使うと簡単になります。\(\int_{-\infty}^{\infty}f(x)\,dx\) に対する標準的な手順は、線分 \([-R,R]\) を半径 \(R\) の上半円 \(C_R\) で閉じることです。留数定理により、上半平面の極より大きいどの \(R\) でも \(\int_{-R}^{R}f(x)\,dx+\int_{C_R}f(z)\,dz=2\pi i\sum\operatorname{Res}\) です。円弧の積分が \(0\) に近づけば、実積分は留数の和に等しくなります。

試す：\(R\) を大きくし、二つの積分の和が一定のまま、円弧の積分が消えていく様子を見てください。

ML評価は円弧の積分を長さ \(\pi R\) と円弧上の \(|f|\) の最大値の積で抑え、\(f\) が \(1/R\) より速く減衰するならこれで十分です。\(1/(1+x^2)\) では上界は \(\pi R/(R^2-1)\to0\) で、\(i\) での留数は \(1/(2i)\) なので、積分は \(2\pi i\cdot\frac1{2i}=\pi\) です。\(1/(1+x^4)\) では内部の極は \(e^{i\pi/4}\) と \(e^{3i\pi/4}\) で、留数は \(1/(4z^3)=-z/4\)、積分は \(\pi/\sqrt2\) です。

フーリエ型の積分にはもう少し注意が要ります。\(\int\frac{\cos kx}{1+x^2}dx\) は \(\int\frac{e^{ikx}}{1+x^2}dx\) の実部で、\(e^{ikz}\) は上半平面で小さく \(|e^{ikz}|=e^{-k\operatorname{Im}z}\) なので、減衰の遅い被積分関数ではML評価だけでは足りなくても、ジョルダンの補題が円弧を消してくれます。\(i\) での留数は \(e^{-k}/(2i)\) で、\(\pi e^{-k}\) が得られます。\(1/(1+x^2)^2\) のような2位の極には微分の公式が必要で、\(i\) での留数は \(\frac{d}{dz}(z+i)^{-2}\big|_{z=i}=-2(2i)^{-3}=\frac1{4i}\)、積分は \(\pi/2\) です。右の図は線分と円弧の積分を \(R\) に対して示します。その和は一定で、円弧の寄与は消えていきます。""",
 [('Closed contour','閉じた経路',r"\begin{aligned}&\int_{-R}^{R}f(x)\,dx+\int_{C_R}f(z)\,dz\\&\quad{}=2\pi i\sum_{\operatorname{Im}z_k>0}\operatorname{Res}(f;z_k)\end{aligned}"),
  ('Bound on the arc','円弧の評価',r"\Big|\int_{C_R}f\,dz\Big|\le\pi R\max_{C_R}|f|\xrightarrow[R\to\infty]{}0")],
 r"With \(R=3\) and \(f=1/(1+z^2)\), the segment gives \(2\arctan3\approx2.498\) and the arc gives \(\pi-2.498\approx0.644\), within the ML bound \(3\pi/8\approx1.178\). The sum is \(\pi\) to machine precision for every \(R>1\). For \(k=1\) the cosine integral is \(\pi/e\approx1.1557\).",
 r"\(R=3\)、\(f=1/(1+z^2)\) では、線分の積分は \(2\arctan3\approx2.498\)、円弧の積分は \(\pi-2.498\approx0.644\) で、ML評価の上界 \(3\pi/8\approx1.178\) に収まっています。\(R>1\) ならどの \(R\) でも和は計算機の精度で \(\pi\) です。\(k=1\) では余弦の積分は \(\pi/e\approx1.1557\) です。",
 r"Closing in the upper half plane is right for \(e^{ikz}\) only when \(k\ge0\); for \(k<0\) close below and reverse the orientation. A pole on the real axis needs a principal value and a small indentation, which contributes half its residue.",
 r"上半平面で閉じるのが正しいのは、\(e^{ikz}\) では \(k\ge0\) のときだけです。\(k<0\) なら下側で閉じて向きを逆にします。実軸上の極には主値と小さな迂回路が必要で、迂回路はその留数の半分を寄与します。",
 r'Why can the semicircle be ignored for \(\int\frac{dx}{1+x^2}\)?',r'\(\int\frac{dx}{1+x^2}\) で半円を無視できるのはなぜですか？',
 r"Its contribution is at most its length \(\pi R\) times \(\max|f|\le1/(R^2-1)\), which tends to \(0\) as \(R\to\infty\).",r"その寄与は多くても長さ \(\pi R\) と \(\max|f|\le1/(R^2-1)\) の積で、\(R\to\infty\) で \(0\) に近づくからです。",
 [['fn','Integrand','被積分関数',0,3,1,0,[[r'\(\frac1{1+x^2}\)',r'\(\frac1{1+x^2}\)'],[r'\(\frac1{1+x^4}\)',r'\(\frac1{1+x^4}\)'],[r'\(\frac{\cos kx}{1+x^2}\)',r'\(\frac{\cos kx}{1+x^2}\)'],[r'\(\frac1{(1+x^2)^2}\)',r'\(\frac1{(1+x^2)^2}\)']]],p('R',r'Radius \(R\)',r'半径 \(R\)',1.2,10,.1,3),p('k',r'Frequency \(k\) (cosine integrand)',r'周波数 \(k\)（余弦の被積分関数）',0,3,.1,1)])])

add_expansion('fluid-dynamics','Fluid dynamics: flow, pressure, and vorticity','流体力学：流れ・圧力・渦度','Streamlines, Bernoulli pressure, and rotating flow.','流線・ベルヌーイ圧力・回転流を可視化します。','physics','Vectors and calculus','ベクトルと微積分','MIT OpenCourseWare · Fluid Dynamics','https://ocw.mit.edu/courses/2-25-advanced-fluid-mechanics-fall-2013/',[
L('streamlines','1. Streamlines','1. 流線','Change the source and sink strengths and inspect the instantaneous velocity field.','湧き出しと吸い込みの強さを変え、瞬間速度場を調べます。',r'\frac{d\mathbf x}{dt}=\mathbf u(\mathbf x,t)','A streamline is tangent to the velocity field at every point.','流線は各点で速度場に接します。','A streamline is not necessarily the path of one marked fluid parcel in unsteady flow.','非定常流では流線は特定の流体粒子の軌跡とは限りません。','What does an arrow encode?','矢印は何を表しますか？','The local velocity direction and relative speed.','局所速度の方向と相対的な速さです。',[p('source','Source strength','湧き出し強度',-2,2,.1,1),p('sink','Sink strength','吸い込み強度',-2,2,.1,-1)]),
L('bernoulli','2. Bernoulli along a streamline','2. 流線に沿うベルヌーイ','Narrow a channel and compare speed, pressure, and elevation along a streamline.','流路を狭め、流線に沿う速さ・圧力・高さを比較します。',[r"P+\frac12\rho v^2+\rho gz=\text{constant}"],'At equal height, faster flow corresponds to lower static pressure.','同じ高さでは速い流れほど静圧が低くなります。','The ideal relation assumes steady, incompressible, inviscid flow along a streamline.','理想式は定常・非圧縮・非粘性の流れを仮定します。','Which term rises in a constriction?','狭窄部で増える項は？','The kinetic term ½ρv² as speed increases.','速さが増えるため運動エネルギー項½ρv²です。',[p('area','Area ratio','面積比',.3,2,.05,.6),p('speed','Inlet speed','入口速度',.5,4,.1,2)]),
L('vorticity','3. Vorticity and circulation','3. 渦度と循環','Rotate a local velocity field and compare vorticity with circulation around a small loop.','局所速度場を回転させ、小さなループの循環と渦度を比較します。',r'\boldsymbol\omega=\nabla\times\mathbf u,\qquad\Gamma=\oint_C\mathbf u\cdot d\mathbf l','Solid-body rotation has uniform vorticity twice the angular speed.','剛体回転の渦度は角速度の2倍で一様です。','A streamline pattern alone does not determine vorticity without velocity magnitudes.','流線の形だけでは速度の大きさがなく、渦度は決まりません。','What does circulation measure?','循環は何を測りますか？','The line integral of velocity around the closed loop.','閉曲線に沿った速度の線積分です。',[p('rotation','Angular speed','角速度',-2,2,.1,1),p('radius','Loop radius','ループ半径',.2,1,.05,.5)])])


add_expansion('statistics-inference','Statistics and inference: signals in data','統計と推測：データの中の信号',r"""Statistics turns data into statements about the process that produced them, with an honest account of the uncertainty. A statistic computed from a random sample is itself random, and its sampling distribution is the basis of every inference: the sample mean has standard error \(\sigma/\sqrt n\) and, by the central limit theorem, an approximately normal distribution; a confidence interval is a procedure that covers the true parameter in a stated fraction of repeated samples; and least squares fits a line by projecting the data onto the model.

For normal data the exact distributions of the \(t\), chi-squared and \(F\) statistics make small-sample inference possible, and R. A. Fisher's geometry explains them: a sample is a point in space, its mean is the shadow on one line and its standard deviation measures the distance from that line. When no formula is available, the bootstrap resamples the data to estimate a sampling distribution directly.

The experiments draw sampling distributions, repeat confidence intervals, fit regression lines, simulate the \(t\), chi-squared and \(F\) distributions, bootstrap a skewed sample, and turn the \(t\) test into an angle in three dimensions.""",r"""統計学は、データからそれを生んだ過程についての主張を、不確かさを正直に添えて引き出します。ランダムな標本から計算した統計量はそれ自身ランダムで、その標本分布があらゆる推測の土台です。標本平均の標準誤差は \(\sigma/\sqrt n\) で、中心極限定理によりその分布はほぼ正規分布になります。信頼区間は、標本を繰り返したとき決められた割合で真のパラメータを含む手続きです。最小二乗法は、データをモデルに射影して直線を当てはめます。

データが正規分布に従うなら、\(t\)、カイ二乗、\(F\) の各統計量の厳密な分布によって小標本でも推測ができます。R. A. フィッシャーの幾何学はその理由を説明します。標本は空間の1点で、平均はある直線への影、標準偏差はその直線からの距離を測ります。公式が手に入らないときは、ブートストラップがデータを再標本化して標本分布を直接推定します。

ここでの実験では、標本分布を描き、信頼区間を繰り返し作り、回帰直線を当てはめ、\(t\)・カイ二乗・\(F\) 分布をシミュレーションし、歪んだ標本をブートストラップし、\(t\) 検定を3次元の角度に置き換えます。""",'applications','Probability and algebra','確率と代数','OpenStax · Introductory Statistics','https://openstax.org/details/books/introductory-statistics-2e',[
L('mean','1. Sampling means','1. 標本平均',
 r"""A statistic is a number computed from a sample, and because the sample is random, so is the statistic. Its distribution over all the samples that could have been drawn is its sampling distribution, and every statement of inference is a statement about one.

Try: Press Play to watch the histogram build up one sample at a time, and compare the readout's standard deviation of the 200 means with \(\sigma/\sqrt n\).

The sample mean \(\bar X=\frac1n\sum X_i\) of \(n\) independent draws from a population with mean \(\mu\) and standard deviation \(\sigma\) has expectation \(\mu\), so it is unbiased, and variance \(\sigma^2/n\), because the variances of independent terms add and the factor \(1/n\) enters squared. Its standard deviation \(\sigma/\sqrt n\) is the standard error: halving it takes four times the data.

The central limit theorem adds the shape: whatever the population, as long as \(\sigma\) is finite, \(\sqrt n(\bar X-\mu)/\sigma\) approaches the standard normal distribution. The experiment draws 200 samples of size \(n\) from a normal, a skewed (exponential) or a uniform population, each with mean 0 and standard deviation \(\sigma\), and plots the histogram of their means against the curve \(N(0,\sigma^2/n)\). The upper panel shows the population and the most recent sample. With the skewed population and small \(n\) the means are still visibly skewed; the normal approximation improves as \(n\) grows.""",
 r"""統計量は標本から計算される数で、標本がランダムなので統計量もランダムです。引かれうるすべての標本にわたるその分布が標本分布で、推測のどの主張も標本分布についての主張です。

試す：再生するとヒストグラムが標本1つずつ積み上がる様子が見られます。読み取り欄の200個の平均の標準偏差を \(\sigma/\sqrt n\) と比べてください。

平均 \(\mu\)、標準偏差 \(\sigma\) の母集団から独立に \(n\) 個引いた標本平均 \(\bar X=\frac1n\sum X_i\) の期待値は \(\mu\) なので不偏です。分散は \(\sigma^2/n\) です。独立な項の分散は足し合わされ、係数 \(1/n\) は2乗で効くからです。その標準偏差 \(\sigma/\sqrt n\) が標準誤差で、半分にするには4倍のデータが必要です。

中心極限定理は形も教えてくれます。\(\sigma\) が有限である限り母集団が何であっても、\(\sqrt n(\bar X-\mu)/\sigma\) は標準正規分布に近づきます。この実験では、平均0、標準偏差 \(\sigma\) の正規・歪んだ（指数）・一様のいずれかの母集団から大きさ \(n\) の標本を200個引き、その平均のヒストグラムを曲線 \(N(0,\sigma^2/n)\) と比べます。上の図は母集団と最新の標本です。歪んだ母集団で \(n\) が小さいと平均の分布にもまだ歪みが見えますが、\(n\) が大きくなるにつれて正規近似は良くなります。""",
 [('Expectation','期待値',r"\operatorname{E}\bar X=\mu"),
  ('Standard error','標準誤差',r"\operatorname{SE}(\bar X)=\frac{\sigma}{\sqrt n}")],
 r"A population has \(\sigma=12\). With \(n=36\) the standard error is \(12/6=2\), so about 95% of sample means fall within \(1.96\times2\approx3.9\) of \(\mu\). Bringing the standard error down to 1 needs \(n=144\), four times as many observations.",
 r"母集団の \(\sigma=12\) とします。\(n=36\) なら標準誤差は \(12/6=2\) で、標本平均の約95%が \(\mu\) から \(1.96\times2\approx3.9\) 以内に入ります。標準誤差を1まで下げるには \(n=144\)、つまり4倍の観測が必要です。",
 r"Even a small standard error does not remove bias from a bad sampling frame: it measures random scatter, not systematic error.",
 r"小さい標準誤差でも、偏った標本枠によるバイアスは消えません。標準誤差が測るのはランダムなばらつきで、系統誤差ではありません。",
 r'What changes when \(n\) quadruples?',r'\(n\) を4倍にすると何が変わりますか？',
 r"The standard error \(\sigma/\sqrt n\) halves.",r"標準誤差 \(\sigma/\sqrt n\) が半分になります。",
 [p('n',r'Sample size \(n\)',r'標本サイズ \(n\)',4,100,1,25),p('sigma',r'Population spread \(\sigma\)',r'母標準偏差 \(\sigma\)',.5,3,.1,1),['shape','Population shape','母集団の形',0,2,1,0,[['Normal','正規'],['Skewed','歪み'],['Uniform','一様']]]]),
L('interval','2. Confidence intervals','2. 信頼区間',
 r"""A confidence interval turns the sampling distribution into a statement about the unknown parameter. If the population is normal with known \(\sigma\), then \(Z=(\bar X-\mu)/(\sigma/\sqrt n)\) has the standard normal distribution whatever \(\mu\) is, so \(P(|Z|\le z_{\alpha/2})=1-\alpha\), where \(z_{\alpha/2}\) cuts off probability \(\alpha/2\) in each tail.

Try: Raise the confidence level and watch all 50 bars widen together while fewer of them miss.

Rearranging the inequality inside the probability gives the interval \(\bar X\pm z_{\alpha/2}\,\sigma/\sqrt n\), which contains \(\mu\) with probability \(1-\alpha\). The probability belongs to the procedure: before the data arrive the interval is random and \(\mu\) is fixed.

The experiment repeats the procedure on 50 samples of size \(n\) from a population with \(\mu=10\) and \(\sigma=2\). Each horizontal bar is one interval, and orange bars miss \(\mu\). The left panel shows where the critical value comes from, the central area \(1-\alpha\) under the standard normal curve.

Moving the confidence level keeps the same 50 samples and rescales every interval at once, because only \(z_{\alpha/2}\) changes; moving \(n\) draws fresh samples and narrows every interval by the factor \(1/\sqrt n\). On average a fraction \(\alpha\) of the intervals miss, so 50 intervals at 95% give about 2.5 misses, and the count varies from run to run. When \(\sigma\) is unknown it is replaced by the sample standard deviation and \(z_{\alpha/2}\) by a Student \(t\) quantile, the subject of experiment 4.""",
 r"""信頼区間は、標本分布を未知のパラメータについての主張に変えます。母集団が正規分布で \(\sigma\) が既知なら、\(Z=(\bar X-\mu)/(\sigma/\sqrt n)\) は \(\mu\) が何であっても標準正規分布に従うので、\(P(|Z|\le z_{\alpha/2})=1-\alpha\) です。ここで \(z_{\alpha/2}\) は両側の裾にそれぞれ確率 \(\alpha/2\) を切り取る値です。

試す：信頼水準を上げ、50本の棒がそろって広がり、外れる棒が減る様子を見てください。

確率の中の不等式を変形すると区間 \(\bar X\pm z_{\alpha/2}\,\sigma/\sqrt n\) が得られ、これは確率 \(1-\alpha\) で \(\mu\) を含みます。この確率は手続きのものです。データが来る前、区間はランダムで \(\mu\) は固定されています。

実験では、\(\mu=10\)、\(\sigma=2\) の母集団から大きさ \(n\) の標本を50個取り、手続きを繰り返します。横棒1本が区間1つで、橙の棒は \(\mu\) を外しています。左の図は臨界値の由来、つまり標準正規曲線の下の中央の面積 \(1-\alpha\) を示します。

信頼水準を動かしても50個の標本は同じで、\(z_{\alpha/2}\) だけが変わるため、すべての区間の幅が一斉に変わります。\(n\) を動かすと新しい標本が引かれ、すべての区間が \(1/\sqrt n\) に比例して狭くなります。平均すると区間の割合 \(\alpha\) が外れるので、95%の区間50個ならおよそ2.5個が外れ、その数は回ごとにばらつきます。\(\sigma\) が未知のときは標本標準偏差で置き換え、\(z_{\alpha/2}\) をスチューデントの \(t\) 分布の分位点に替えます。それが実験4の主題です。""",
 [('Interval','区間',r"\bar x\pm z_{\alpha/2}\frac{\sigma}{\sqrt n}"),
  ('Critical value','臨界値',r"P\bigl(|Z|\le z_{\alpha/2}\bigr)=1-\alpha")],
 r"With \(n=25\), \(\sigma=2\) and \(\bar x=10.6\), the 95% interval is \(10.6\pm1.96\cdot2/5=10.6\pm0.784\), that is \([9.82,\,11.38]\). At 99%, \(z_{0.005}=2.576\) and the half-width grows to \(1.03\).",
 r"\(n=25\)、\(\sigma=2\)、\(\bar x=10.6\) なら、95%区間は \(10.6\pm1.96\cdot2/5=10.6\pm0.784\)、つまり \([9.82,\,11.38]\) です。99%では \(z_{0.005}=2.576\) で、半幅は \(1.03\) に広がります。",
 r"The 95% describes the long-run coverage of the procedure over repeated samples; it is not a probability statement about this one fixed parameter.",
 r"95%は、標本を繰り返したときの手続きの長期的な被覆率を表します。固定された1つのパラメータについての確率ではありません。",
 'What narrows the interval?','区間を狭めるものは何ですか？',
 r"More observations, less variability, or a lower confidence level: the half-width is \(z_{\alpha/2}\sigma/\sqrt n\).",r"観測を増やすこと、ばらつきを減らすこと、信頼水準を下げることです。半幅は \(z_{\alpha/2}\sigma/\sqrt n\) です。",
 [p('n',r'Sample size \(n\)',r'標本サイズ \(n\)',4,100,1,25),p('level','Confidence level','信頼水準',.8,.99,.01,.95)]),
L('regression','3. Least-squares regression','3. 最小二乗回帰',
 r"""Least squares fits the line \(\hat y=\hat\beta_0+\hat\beta_1x\) that makes the sum of squared residuals \(\sum(y_i-\hat y_i)^2\) as small as possible. Setting its derivatives with respect to the two coefficients to zero gives the normal equations, whose solution is below: the slope is the covariance of \(x\) and \(y\) divided by the variance of \(x\), and the intercept makes the line pass through the point of means \((\bar x,\bar y)\).

Try: Drag any point: the line refits, always through \((\bar x,\bar y)\), and a point far from \(\bar x\) pulls the slope hardest because it carries the most weight in \(S_{xx}\).

In matrix form, with the design matrix \(X\) whose rows are \((1,x_i)\), the solution is \(\hat\beta=(X^TX)^{-1}X^Ty\). The residuals sum to zero and are uncorrelated with \(x\), which is the normal equations again. If the errors are independent with variance \(\sigma^2\), the residual variance \(s^2=\sum e_i^2/(n-2)\) estimates \(\sigma^2\), two degrees of freedom being spent on the two coefficients, and \(\hat\beta_1\pm t_{0.975,n-2}\,s/\sqrt{S_{xx}}\) is a 95% interval for the slope.

Twelve points are generated around the line \(y=1+\beta_1x\) with normal noise of the chosen scale. The shaded band is the 95% confidence band for the mean response, narrowest at \(\bar x\). The right panel plots the residuals against \(x\); a curved pattern there would say that the straight-line model is wrong.""",
 r"""最小二乗法は、残差平方和 \(\sum(y_i-\hat y_i)^2\) を最小にする直線 \(\hat y=\hat\beta_0+\hat\beta_1x\) を当てはめます。2つの係数についての導関数を0とおくと正規方程式が得られ、その解が下の式です。傾きは \(x\) と \(y\) の共分散を \(x\) の分散で割ったもので、切片は直線が平均の点 \((\bar x,\bar y)\) を通るように決まります。

試す：どの点もドラッグできます。直線は当てはめ直されて常に \((\bar x,\bar y)\) を通り、\(\bar x\) から遠い点ほど \(S_{xx}\) への寄与が大きいので傾きを強く引っ張ります。

行列で書くと、行が \((1,x_i)\) の計画行列 \(X\) を使って \(\hat\beta=(X^TX)^{-1}X^Ty\) です。残差の和は0で、残差は \(x\) と無相関です。これも正規方程式そのものです。誤差が独立で分散 \(\sigma^2\) なら、残差分散 \(s^2=\sum e_i^2/(n-2)\) が \(\sigma^2\) を推定します。2つの係数に自由度を2つ使うためです。そして \(\hat\beta_1\pm t_{0.975,n-2}\,s/\sqrt{S_{xx}}\) が傾きの95%区間です。

直線 \(y=1+\beta_1x\) のまわりに、選んだ大きさの正規ノイズで12個の点を生成します。網掛けは平均応答の95%信頼帯で、\(\bar x\) で最も狭くなります。右の図は \(x\) に対する残差です。そこに曲がった模様が見えたら、直線モデルが間違っているしるしです。""",
 [('Matrix form','行列の形',r"\hat\beta=(X^TX)^{-1}X^Ty"),
  ('Slope','傾き',r"\hat\beta_1=\frac{S_{xy}}{S_{xx}}=\frac{\sum(x_i-\bar x)(y_i-\bar y)}{\sum(x_i-\bar x)^2}"),
  ('Intercept','切片',r"\hat\beta_0=\bar y-\hat\beta_1\bar x")],
 r"For the points \((0,1)\), \((1,3)\), \((2,2)\), \((3,5)\): \(\bar x=1.5\), \(\bar y=2.75\), \(S_{xx}=5\) and \(S_{xy}=5.5\), so \(\hat\beta_1=1.1\) and \(\hat\beta_0=2.75-1.1\cdot1.5=1.1\). The residuals are \(-0.1,\,0.8,\,-1.3,\,0.6\), which sum to zero.",
 r"点 \((0,1)\)、\((1,3)\)、\((2,2)\)、\((3,5)\) では \(\bar x=1.5\)、\(\bar y=2.75\)、\(S_{xx}=5\)、\(S_{xy}=5.5\) なので、\(\hat\beta_1=1.1\)、\(\hat\beta_0=2.75-1.1\cdot1.5=1.1\) です。残差は \(-0.1,\,0.8,\,-1.3,\,0.6\) で、和は0です。",
 r"Association in a fitted line does not establish causation, and the band covers the mean response, not new individual observations, which need the wider prediction band.",
 r"回帰直線に表れる関連だけでは因果は示せません。また、網掛けの帯が含むのは平均応答で、個々の新しい観測ではありません。新しい観測にはより広い予測帯が必要です。",
 'What does a residual measure?','残差は何を測りますか？',
 r"The observed response minus the fitted response, \(e_i=y_i-\hat y_i\): the vertical distance from the point to the line.",r"観測応答から当てはめた応答を引いたもの \(e_i=y_i-\hat y_i\)、つまり点から直線までの鉛直距離です。",
 [p('slope',r'Slope \(\beta_1\)',r'傾き \(\beta_1\)',-.5,2,.05,1),p('noise',r'Noise scale \(\sigma\)',r'ノイズの大きさ \(\sigma\)',0,.8,.05,.4)]),
L('si-sampling','4. Sampling distributions: t, chi-squared and F','4. 標本分布：t・カイ二乗・F',
 r"""When \(\sigma\) is unknown, inference uses statistics whose distributions do not depend on it. For a sample of \(n\) from \(N(\mu,\sigma^2)\), three facts carry most of classical statistics.

Try: Choose a statistic and the sample sizes. Press Play to redraw the histogram one batch of samples at a time.

The scaled sample variance \((n-1)S^2/\sigma^2\) has the chi-squared distribution with \(n-1\) degrees of freedom, the distribution of a sum of \(n-1\) squared independent standard normals; one degree of freedom is lost because the deviations \(X_i-\bar X\) add to zero. The sample mean and \(S^2\) are independent (experiment 6 shows why), so \(T=(\bar X-\mu)/(S/\sqrt n)\), a standard normal divided by the square root of an independent \(\chi^2_{n-1}/(n-1)\), has Student's \(t\) distribution with \(n-1\) degrees of freedom. And the ratio of the sample variances of two independent samples from populations with equal \(\sigma\), \(F=S_1^2/S_2^2\), has the \(F\) distribution with \((n-1,\,m-1)\) degrees of freedom.

The histogram shows 4000 values computed from simulated normal samples, the curve is the exact density, and the shaded tail beyond the critical value holds 5% of the probability (2.5% in each tail for \(t\)). For small \(n\) the \(t\) curve has visibly heavier tails than the normal. The right panel shows how the critical value moves as the degrees of freedom grow; for \(t\) it falls toward \(1.96\), which is why small samples need wider intervals.""",
 r"""\(\sigma\) が未知のとき、推測にはその分布が \(\sigma\) によらない統計量を使います。\(N(\mu,\sigma^2)\) からの大きさ \(n\) の標本について、古典統計の大部分を支える事実が3つあります。

試す：統計量と標本サイズを選んでください。再生するとヒストグラムを標本の束ごとに描き直します。

尺度を変えた標本分散 \((n-1)S^2/\sigma^2\) は自由度 \(n-1\) のカイ二乗分布、つまり独立な標準正規変数 \(n-1\) 個の2乗和の分布に従います。偏差 \(X_i-\bar X\) の和が0になるので、自由度が1つ減ります。標本平均と \(S^2\) は独立です（理由は実験6で見ます）。そのため \(T=(\bar X-\mu)/(S/\sqrt n)\) は、標準正規変数を独立な \(\chi^2_{n-1}/(n-1)\) の平方根で割ったもので、自由度 \(n-1\) のスチューデントの \(t\) 分布に従います。さらに、\(\sigma\) の等しい母集団からの独立な2標本の標本分散の比 \(F=S_1^2/S_2^2\) は、自由度 \((n-1,\,m-1)\) の \(F\) 分布に従います。

ヒストグラムはシミュレーションした正規標本から計算した4000個の値、曲線は厳密な密度で、臨界値の先の網掛けの裾には確率の5%（\(t\) では両側に2.5%ずつ）があります。\(n\) が小さいと \(t\) 曲線の裾は正規分布より目に見えて重くなります。右の図は自由度とともに臨界値がどう動くかを示します。\(t\) では \(1.96\) に向かって下がり、小標本で区間を広く取る必要があるのはこのためです。""",
 [('Chi-squared','カイ二乗',r"\frac{(n-1)S^2}{\sigma^2}\sim\chi^2_{n-1}"),
  ("Student's t",'スチューデントの t',r"T=\frac{\bar X-\mu}{S/\sqrt n}\sim t_{n-1}"),
  ('Ratio of variances','分散の比',r"\frac{S_1^2}{S_2^2}\sim F_{n-1,\,m-1}")],
 r"A sample of \(n=10\) has \(\bar x=4.2\) and \(s=1.5\). The critical value is \(t_{0.975,9}=2.262\), so the 95% interval for \(\mu\) is \(4.2\pm2.262\cdot1.5/\sqrt{10}=4.2\pm1.07\). With the normal value \(1.96\) the interval would be 13% too short and would cover \(\mu\) only about 92% of the time.",
 r"\(n=10\) の標本で \(\bar x=4.2\)、\(s=1.5\) とします。臨界値は \(t_{0.975,9}=2.262\) なので、\(\mu\) の95%区間は \(4.2\pm2.262\cdot1.5/\sqrt{10}=4.2\pm1.07\) です。正規分布の値 \(1.96\) を使うと区間は13%短すぎ、\(\mu\) を含むのは約92%の場合だけになります。",
 r"These exact distributions assume normal data. The \(t\) procedure is robust to moderate non-normality once \(n\) is moderate, but the chi-squared and \(F\) results for variances are not: heavy tails make them badly wrong even for large samples.",
 r"これらの厳密な分布は正規データを仮定しています。\(t\) の手続きは \(n\) がそれなりに大きければ多少の非正規性に頑健ですが、分散についてのカイ二乗と \(F\) の結果はそうではありません。裾が重いと、大標本でも大きく外れます。",
 r'Why does \(T\) have heavier tails than \(Z\)?',r'なぜ \(T\) は \(Z\) より裾が重いのですか？',
 r"Because \(S\) is itself random: when it happens to be small, \(T\) is large, which adds probability to the tails. As \(n\) grows, \(S\to\sigma\) and \(t_{n-1}\to N(0,1)\).",r"\(S\) 自身がランダムだからです。\(S\) がたまたま小さいと \(T\) が大きくなり、裾に確率が加わります。\(n\) が大きくなると \(S\to\sigma\) となり、\(t_{n-1}\to N(0,1)\) です。",
 [['stat','Statistic','統計量',0,2,1,0,[['Student t','スチューデントの t'],['Chi-squared','カイ二乗'],['F ratio','F 比']]],p('n',r'Sample size \(n\)',r'標本サイズ \(n\)',2,30,1,5),p('m',r'Second sample size \(m\) (for \(F\))',r'2つ目の標本サイズ \(m\)（\(F\) 用）',2,30,1,8)]),
L('si-bootstrap','5. The bootstrap','5. ブートストラップ',
 r"""The bootstrap estimates a sampling distribution when no formula is available. The sampling distribution of a statistic \(\hat\theta\) depends on the unknown population distribution \(F\). Bradley Efron's idea (1979) is to replace \(F\) by the empirical distribution \(\hat F_n\) of the sample, which puts mass \(1/n\) on each observation, and to simulate from it: draw \(n\) values from the sample with replacement, compute the statistic \(\hat\theta^*\) on this resample, and repeat \(B\) times.

Try: Press Play to watch the resamples accumulate.

The spread of the \(\hat\theta^*\) estimates the standard error of \(\hat\theta\), and their 2.5% and 97.5% quantiles give the percentile interval. Nothing here needs a formula for the standard error, so the same recipe works for a median, a correlation or a trimmed mean.

The population here is skewed, lognormal with median 1 and mean \(e^{0.18}\approx1.197\), and one sample of size \(n\) is shown as dots. The histogram is the bootstrap distribution from \(B\) resamples. The teal curve is the true sampling distribution, which the experiment can compute only because it knows the population, shifted to center on \(\hat\theta\) so the two spreads can be compared; the dashed line is the true value \(\theta\).

Drag the largest observation to make it an outlier: the bootstrap distribution of the mean widens and breaks into clumps according to how many copies of the outlier each resample contains, while the median barely notices.""",
 r"""ブートストラップは、公式がないときに標本分布を推定する方法です。統計量 \(\hat\theta\) の標本分布は未知の母集団分布 \(F\) に依存します。ブラッドリー・エフロンの着想（1979年）は、\(F\) を標本の経験分布 \(\hat F_n\)（各観測に質量 \(1/n\) を置く分布）で置き換え、そこからシミュレーションすることです。標本から復元抽出で \(n\) 個引き、この再標本で統計量 \(\hat\theta^*\) を計算し、それを \(B\) 回繰り返します。

試す：再生すると再標本が積み上がる様子が見られます。

\(\hat\theta^*\) のばらつきが \(\hat\theta\) の標準誤差の推定になり、その2.5%点と97.5%点がパーセンタイル区間を与えます。標準誤差の公式はどこにも要らないので、中央値でも相関係数でもトリム平均でも同じ手順が使えます。

ここでの母集団は中央値1、平均 \(e^{0.18}\approx1.197\) の歪んだ対数正規分布で、大きさ \(n\) の標本1つを点で示します。ヒストグラムは \(B\) 個の再標本によるブートストラップ分布です。青緑の曲線は真の標本分布で、母集団を知っているこの実験だからこそ計算できます。2つの広がりを比べられるよう \(\hat\theta\) を中心に平行移動してあり、破線は真の値 \(\theta\) です。

最大の観測をドラッグして外れ値にしてみてください。平均のブートストラップ分布は広がり、各再標本に外れ値が何個含まれるかによっていくつもの塊に分かれますが、中央値はほとんど影響を受けません。""",
 [('Resample','再標本',r"x^*_1,\dots,x^*_n\sim\hat F_n"),
  ('Statistic','統計量',r"\hat\theta^*_b=s(x^*)"),
  ('Standard error','標準誤差',r"\widehat{\operatorname{SE}}=\sqrt{\tfrac{1}{B-1}\textstyle\sum_b\bigl(\hat\theta^*_b-\bar\theta^*\bigr)^2}")],
 r"For the sample \(1,2,6\) the plug-in variance is \(\hat\sigma^2=\frac13\bigl(4+1+9\bigr)=\frac{14}3\), so as \(B\to\infty\) the bootstrap standard error of the mean tends to \(\sqrt{\hat\sigma^2/n}=\sqrt{14/9}\approx1.25\). That is slightly less than the textbook \(s/\sqrt n=\sqrt{7/3}\approx1.53\), because \(\hat F_n\) uses the divisor \(n\) where \(s^2\) uses \(n-1\).",
 r"標本 \(1,2,6\) のプラグイン分散は \(\hat\sigma^2=\frac13\bigl(4+1+9\bigr)=\frac{14}3\) なので、\(B\to\infty\) で平均のブートストラップ標準誤差は \(\sqrt{\hat\sigma^2/n}=\sqrt{14/9}\approx1.25\) に近づきます。教科書の \(s/\sqrt n=\sqrt{7/3}\approx1.53\) より少し小さいのは、\(s^2\) が \(n-1\) で割るところを \(\hat F_n\) は \(n\) で割るからです。",
 r"The bootstrap cannot repair a sample that misrepresents the population, and it fails for statistics driven by the extremes, such as the sample maximum: a resample repeats the largest observation with probability \(1-(1-1/n)^n\approx1-1/e\approx0.63\).",
 r"ブートストラップは母集団をうまく代表しない標本を直すことはできません。また、標本最大値のように極端な値で決まる統計量ではうまくいきません。再標本は確率 \(1-(1-1/n)^n\approx1-1/e\approx0.63\) で最大の観測を含むからです。",
 'Why resample with replacement?','なぜ復元抽出で再標本化するのですか？',
 r"Drawing \(n\) from \(n\) without replacement only returns the same sample in a new order. With replacement each resample is an independent sample from \(\hat F_n\), the best available stand-in for the population.",r"\(n\) 個から \(n\) 個を非復元で引くと、同じ標本を並べ替えるだけです。復元抽出なら、各再標本は母集団の最良の代役である \(\hat F_n\) からの独立な標本になります。",
 [['stat','Statistic','統計量',0,1,1,0,[['Mean','平均'],['Median','中央値']]],p('n',r'Sample size \(n\)',r'標本サイズ \(n\)',10,80,1,25),p('B',r'Resamples \(B\)',r'再標本の数 \(B\)',200,4000,200,2000)]),
L('si-fisher','6. A sample of three as a point in space','6. 点としての3つの標本',
 r"""With \(n=3\) observations a sample is a single point \(\mathbf x=(x_1,x_2,x_3)\) in space, and the familiar statistics become geometry. Projecting \(\mathbf x\) onto the line through \(\mathbf 1=(1,1,1)\) gives \(\bar x\,\mathbf 1\), so the sample mean is the shadow on the equiangular line. The residual \(\mathbf r=\mathbf x-\bar x\,\mathbf 1\) lies in the plane \(x_1+x_2+x_3=0\) perpendicular to it, with \(|\mathbf r|^2=\sum(x_i-\bar x)^2=(n-1)s^2\).

Try: Drag the gold sample point and read its mean, standard deviation, angle and \(t\); the right panel marks \(t\) on the exact \(t_2\) density.

For a test of \(\mu=0\) the \(t\) statistic depends only on the angle \(\theta\) between \(\mathbf x\) and the line: \(t=\sqrt{n-1}\cot\theta\). Draw the sample from \(N(0,\sigma^2)\) and the density of \(\mathbf x\) depends only on \(|\mathbf x|\), so it is unchanged by every rotation. Rotations about the line move \(\mathbf r\) around its plane without changing \(\bar x\), which is why \(\bar x\) and \(s\) are independent, and the angle \(\theta\) has a distribution that does not involve \(\sigma\), which is why \(t\) does not either. This is R. A. Fisher's geometric argument of 1915.

The cloud is 600 simulated samples. The narrow double cone around the line holds the samples with \(|t|>t^*\), where \(t^*\) is the critical value of \(t_2\) at the chosen level: they point almost along \(\mathbf 1\), with a mean that is large compared with their spread. They are the tests that reject, shown in orange, and their fraction is close to \(1-\) level.""",
 r"""観測が \(n=3\) 個なら、標本は空間の1点 \(\mathbf x=(x_1,x_2,x_3)\) で、おなじみの統計量は幾何になります。\(\mathbf x\) を \(\mathbf 1=(1,1,1)\) を通る直線に射影すると \(\bar x\,\mathbf 1\) になるので、標本平均はこの等角直線への影です。残差 \(\mathbf r=\mathbf x-\bar x\,\mathbf 1\) はそれに垂直な平面 \(x_1+x_2+x_3=0\) にあり、\(|\mathbf r|^2=\sum(x_i-\bar x)^2=(n-1)s^2\) です。

試す：金色の標本点をドラッグして、平均・標準偏差・角・\(t\) を読み取ってください。右の図は厳密な \(t_2\) 密度の上に \(t\) を示します。

\(\mu=0\) の検定では、\(t\) 統計量は \(\mathbf x\) と直線のなす角 \(\theta\) だけで決まり、\(t=\sqrt{n-1}\cot\theta\) です。標本を \(N(0,\sigma^2)\) から引くと \(\mathbf x\) の密度は \(|\mathbf x|\) だけに依存するので、どんな回転でも変わりません。直線のまわりの回転は \(\bar x\) を変えずに \(\mathbf r\) を平面内で回します。\(\bar x\) と \(s\) が独立なのはこのためです。また角 \(\theta\) の分布は \(\sigma\) を含まないので、\(t\) の分布も \(\sigma\) によりません。これは1915年の R. A. フィッシャーの幾何学的な議論です。

点群はシミュレーションした600個の標本です。直線のまわりの細い二重円錐には \(|t|>t^*\) の標本が入ります。\(t^*\) は選んだ水準での \(t_2\) の臨界値です。これらはほぼ \(\mathbf 1\) の方向を向き、ばらつきに比べて平均が大きい標本です。橙で示したこれらが棄却される検定で、その割合は \(1-\) 水準に近くなります。""",
 [('Mean and residual','平均と残差',r"\mathbf x=\bar x\,\mathbf 1+\mathbf r"),
  ('Length of the residual','残差の長さ',r"|\mathbf r|^2=(n-1)s^2"),
  ('Test statistic','検定統計量',r"t=\frac{\bar x}{s/\sqrt n}=\sqrt{n-1}\,\cot\theta")],
 r"For \(\mathbf x=(1,2,6)\): \(\bar x=3\), \(\mathbf r=(-2,-1,3)\) and \(|\mathbf r|^2=14=2s^2\), so \(s=\sqrt7\approx2.65\) and \(t=3/(\sqrt7/\sqrt3)\approx1.96\). The angle has \(\cot\theta=\sqrt3\cdot3/\sqrt{14}\approx1.39\), so \(\theta\approx35.8^\circ\), and indeed \(\sqrt2\cot\theta\approx1.96\).",
 r"\(\mathbf x=(1,2,6)\) では \(\bar x=3\)、\(\mathbf r=(-2,-1,3)\)、\(|\mathbf r|^2=14=2s^2\) なので、\(s=\sqrt7\approx2.65\)、\(t=3/(\sqrt7/\sqrt3)\approx1.96\) です。角は \(\cot\theta=\sqrt3\cdot3/\sqrt{14}\approx1.39\) なので \(\theta\approx35.8^\circ\) で、確かに \(\sqrt2\cot\theta\approx1.96\) です。",
 r"The picture is exact only for normal samples: among distributions with independent coordinates, only the normal makes the density of \(\mathbf x\) depend on \(|\mathbf x|\) alone (Maxwell's characterization). With \(n\) observations the same geometry holds in \(\mathbb R^n\).",
 r"この図が厳密なのは正規標本だけです。座標が独立な分布のうち、\(\mathbf x\) の密度が \(|\mathbf x|\) だけで決まるのは正規分布だけです（マクスウェルの特徴づけ）。観測が \(n\) 個なら、同じ幾何が \(\mathbb R^n\) で成り立ちます。",
 r'Which rotations leave both \(\bar x\) and \(s\) unchanged?',r'\(\bar x\) と \(s\) の両方を変えない回転はどれですか？',
 r"Every rotation about the equiangular line: it fixes the shadow \(\bar x\,\mathbf 1\) and preserves the length of \(\mathbf r\).",r"等角直線のまわりのすべての回転です。影 \(\bar x\,\mathbf 1\) を固定し、\(\mathbf r\) の長さを保ちます。",
 [p('level','Confidence level','信頼水準',.8,.99,.01,.95),p('x1',r'Observation \(x_1\)',r'観測 \(x_1\)',-3,3,.05,.2),p('x2',r'Observation \(x_2\)',r'観測 \(x_2\)',-3,3,.05,.9),p('x3',r'Observation \(x_3\)',r'観測 \(x_3\)',-3,3,.05,1.6)])])

add_expansion('special-relativity','Special relativity: space, time, and light','特殊相対性理論：空間・時間・光','Lorentz diagrams, time dilation, and invariant intervals.','ローレンツ図・時間の遅れ・不変間隔を調べます。','physics','Algebra and geometry','代数と幾何','Einstein Online · Special Relativity','https://www.einstein-online.info/en/spotlight/special-relativity/',[
L('relativity-lorentz','1. Lorentz diagrams','1. ローレンツ図','Change relative speed and see how the coordinate grid tilts while light rays remain at 45°.','相対速度を変え、光線が45°のまま座標格子が傾く様子を見ます。',r'x\prime=\gamma(x-vt),\qquad t\prime=\gamma(t-vx/c^2)','The light cone is invariant under a Lorentz boost.','光円錐はローレンツ変換で不変です。','The diagram uses units with c=1.','図ではc=1の単位を使います。','What stays fixed for all inertial observers?','すべての慣性系で固定されるものは？','The speed of light and the spacetime interval.','光速と時空間隔です。',[p('v','Relative speed / c','相対速度 / c',-.8,.8,.05,.5)]),
L('spacetime','2. Proper time','2. 固有時','Compare a moving clock with the coordinate clock and inspect time dilation.','運動する時計と座標時計を比較し、時間の遅れを見ます。',[r"\Delta\tau=\Delta t\sqrt{1-v^2/c^2}=\frac{\Delta t}{\gamma}"],'A moving clock accumulates less proper time between the same events.','同じ2事象の間で、運動する時計の固有時は短くなります。','The effect is reciprocal between inertial frames; acceleration changes the comparison setup.','慣性系同士では相互的で、加速度が比較設定を変えます。','What happens as v approaches c?','vがcに近づくとどうなりますか？','The proper-time factor approaches zero.','固有時の係数は0に近づきます。',[p('v','Speed / c','速さ / c',0,.99,.01,.6),p('time','Coordinate time','座標時間',1,10,.1,4)]),
L('twin','3. Relativistic momentum','3. 相対論的運動量','Increase speed and compare Newtonian momentum with the relativistic correction.','速さを増やし、ニュートン運動量と相対論的補正を比較します。',r'\mathbf p=\gamma m\mathbf v,\qquad E^2=(pc)^2+(mc^2)^2','At low speed γ≈1; near c the correction dominates.','低速ではγ≈1ですが、c付近で補正が支配的になります。','Mass-energy units and c=1 are used for the plot.','図では質量エネルギー単位とc=1を使います。','Why can a massive object not reach c?','質量を持つ物体がcに達しないのはなぜですか？','γ diverges, requiring unbounded energy.','γが発散し、無限大のエネルギーが必要になるためです。',[p('v','Speed / c','速さ / c',0,.99,.01,.8),p('mass','Rest mass','静止質量',.5,2,.1,1)])])

add_expansion('differential-geometry','Differential geometry: curvature and shape','微分幾何：曲率と形',r"""Differential geometry uses calculus to measure shape. A curve in space is described at each point by a moving frame, the tangent, normal and binormal, and two numbers say how it turns: the curvature \(\kappa\), how fast it bends, and the torsion \(\tau\), how fast it leaves its plane. The Frenet–Serret equations show that these two functions of arc length determine the curve up to a rigid motion.

A surface carries two quadratic forms. The first fundamental form \(E\,du^2+2F\,du\,dv+G\,dv^2\) measures lengths and angles on the surface, and the second \(L\,du^2+2M\,du\,dv+N\,dv^2\) measures how the surface bends away from its tangent plane. Together they give the principal curvatures \(\kappa_1,\kappa_2\), the largest and smallest bending of a normal section, and the Gaussian curvature \(K=\kappa_1\kappa_2\).

Gauss's Theorema Egregium says that \(K\) can be computed from the first form alone, so it is intrinsic: bending a surface without stretching cannot change it, which is why no flat map of the Earth keeps all distances. Geodesics are the straightest curves on a surface, and the Gauss–Bonnet theorem ties curvature to topology: the angles of a geodesic triangle add up to \(\pi+\iint K\,dA\), and the total curvature of a closed surface is \(2\pi\chi\), fixed by the number of holes.

The experiments measure the curvature of plane curves, follow geodesics on a torus, compute Gaussian curvature on a graph, carry the Frenet frame along space curves, find principal directions on curved surfaces, and add up the angles of triangles on a sphere.""",r"""微分幾何は微積分を使って形を測ります。空間曲線は各点で動標構、つまり接ベクトル・主法線・従法線で記述され、その曲がり方は2つの数で表されます。曲がる速さである曲率 \(\kappa\) と、平面から離れる速さである捩率 \(\tau\) です。フレネ・セレの公式から、弧長のこの2つの関数が剛体運動を除いて曲線を決めることがわかります。

曲面は2つの2次形式をもちます。第一基本形式 \(E\,du^2+2F\,du\,dv+G\,dv^2\) は曲面上の長さと角を測り、第二基本形式 \(L\,du^2+2M\,du\,dv+N\,dv^2\) は曲面が接平面からどう曲がって離れるかを測ります。両者を合わせると、法断面の曲がりの最大と最小である主曲率 \(\kappa_1,\kappa_2\) と、ガウス曲率 \(K=\kappa_1\kappa_2\) が得られます。

ガウスの驚異の定理によれば、\(K\) は第一基本形式だけから計算できるので内在的です。伸縮なしに曲面を曲げても \(K\) は変わりません。地球の平らな地図ですべての距離を保てないのはこのためです。測地線は曲面上で最もまっすぐな曲線で、ガウス・ボンネの定理は曲率と位相を結びつけます。測地三角形の角の和は \(\pi+\iint K\,dA\) で、閉曲面の全曲率は穴の数で決まる \(2\pi\chi\) です。

ここでの実験では、平面曲線の曲率を測り、トーラス上の測地線を追い、グラフのガウス曲率を計算し、空間曲線に沿ってフレネ標構を運び、曲がった曲面上で主方向を求め、球面上の三角形の角を足し合わせます。""",'geometry','Calculus and vectors','微積分とベクトル','MIT OpenCourseWare · Differential Geometry','https://ocw.mit.edu/courses/18-950-differential-geometry-fall-2008/',[
L('curvature','1. Curvature of a curve','1. 曲線の曲率',
 r"""The curvature of a plane curve measures how fast its direction turns per unit length. If the unit tangent \(\mathbf T\) makes the angle \(\varphi\) with the \(x\)-axis, then \(\kappa=d\varphi/ds\): a straight line has \(\kappa=0\), and a circle of radius \(R\) has \(\kappa=1/R\) everywhere.

Try: Choose a curve and how strongly it bends, and drag the point along it.

For a curve given as \((x(t),y(t))\) in any parameter, the chain rule turns this into the formula below, whose numerator is the cross product of velocity and acceleration and whose denominator removes the speed. The sign records the direction of turning: positive where the curve turns left, counterclockwise, and negative where it turns right. At each point the osculating circle, centered on the normal at distance \(1/|\kappa|\), is the circle that matches the curve to second order: same point, same tangent and same curvature.

The curvature comb draws \(\kappa\) as spikes along the curve, and the graph on the right plots signed curvature against arc length. Its integral is the total turning of the tangent, and for a closed curve that total is always \(2\pi\) times a whole number, the turning number, however the curve is deformed: a first glimpse of the way integrals of curvature become topological invariants, which experiment 6 develops for surfaces.""",
 r"""平面曲線の曲率は、単位長さあたりに向きがどれだけ速く回るかを測ります。単位接ベクトル \(\mathbf T\) が \(x\) 軸となす角を \(\varphi\) とすると \(\kappa=d\varphi/ds\) です。直線では \(\kappa=0\)、半径 \(R\) の円ではどこでも \(\kappa=1/R\) です。

試す：曲線とその曲がり具合を選び、曲線に沿って点をドラッグしてください。

任意のパラメータで \((x(t),y(t))\) と与えられた曲線では、連鎖律によってこれが下の式になります。分子は速度と加速度の外積、分母は速さの影響を取り除きます。符号は曲がる向きを表し、曲線が左（反時計回り）に曲がる所で正、右に曲がる所で負です。各点の接触円は、法線上の距離 \(1/|\kappa|\) に中心をもち、曲線と2次まで一致する円です。同じ点、同じ接線、同じ曲率をもちます。

曲率の櫛は \(\kappa\) を曲線に沿った棘として描き、右のグラフは符号付き曲率を弧長に対してプロットします。その積分は接線の総回転角で、閉曲線では曲線をどう変形しても、常に \(2\pi\) の整数倍（回転数）になります。曲率の積分が位相不変量になることの最初の例で、実験6で曲面について展開します。""",
 [('Curvature','曲率',r"\kappa=\frac{d\varphi}{ds}=\frac{x'y''-y'x''}{(x'^2+y'^2)^{3/2}}"),
  ('Total turning','総回転角',r"\oint\kappa\,ds=2\pi\times(\text{turning number})")],
 r"For the ellipse \(x=a\cos t\), \(y=b\sin t\), the formula gives \(\kappa=\frac{ab}{(a^2\sin^2t+b^2\cos^2t)^{3/2}}\). With \(a=1.6\) and \(b=1\), the ends of the long axis have \(\kappa=a/b^2=1.6\), radius \(0.625\), and the ends of the short axis have \(\kappa=b/a^2\approx0.39\), radius \(2.56\).",
 r"楕円 \(x=a\cos t\)、\(y=b\sin t\) では \(\kappa=\frac{ab}{(a^2\sin^2t+b^2\cos^2t)^{3/2}}\) です。\(a=1.6\)、\(b=1\) では、長軸の端で \(\kappa=a/b^2=1.6\)（半径 \(0.625\)）、短軸の端で \(\kappa=b/a^2\approx0.39\)（半径 \(2.56\)）です。",
 r"The formula gives signed curvature; its absolute value is the curvature of the curve as an unoriented set, and the sign flips if the curve is traversed the other way.",
 r"この式は符号付き曲率を与えます。その絶対値が向きを考えない曲線の曲率で、曲線を逆向きにたどると符号が反転します。",
 r'Where is \(\kappa\) largest?',r'\(\kappa\) が最大なのはどこですか？',
 r"Where the tangent direction changes fastest with arc length, which is where the osculating circle is smallest.",r"弧長に対して接線方向が最も速く変わる所、つまり接触円が最も小さい所です。",
 [['curve','Curve','曲線',0,2,1,0,[['Wave','波'],['Ellipse','楕円'],['Limaçon','リマソン']]],p('bend','Bend amount','曲がりの量',0,1,.05,.45),p('at','Point along the curve','曲線上の位置',0,1,.005,.3)]),
L('geodesic-surface','2. Geodesics on a torus','2. トーラス上の測地線',
 r"""A geodesic is a curve on a surface that is as straight as the surface allows: its acceleration has no component along the surface, \(\nabla_{\dot\gamma}\dot\gamma=0\), so a bug walking it never steers left or right. Short arcs of geodesics are the shortest paths between their ends.

Try: Launch a geodesic from the point at tube angle \(v_0\), heading at angle \(\psi\) to the parallel, and compare it with the coordinate line that starts the same way.

On the torus with radii \(R=2\) and \(r=0.8\), parametrized by the angle \(u\) around the axis and \(v\) around the tube, the geodesic equation becomes the two equations below, whose coefficients are the Christoffel symbols of the torus. In the flat \((u,v)\) chart the coordinate line is straight and the geodesic bends; on the surface it is the other way round, and the readout shows the sideways acceleration that the coordinate line has.

The torus is a surface of revolution, and Clairaut's relation \(\rho\cos\psi=c\), with \(\rho\) the distance from the axis, is conserved along every geodesic; it is the surface version of conservation of angular momentum. It decides the fate of the curve: if \(|c|<R-r\) the geodesic can reach the inner equator and winds through the hole, and otherwise it oscillates in a band about the outer equator. The torus is colored by Gaussian curvature, positive on the outside and negative on the inside.""",
 r"""測地線は曲面が許す限りまっすぐな曲線です。その加速度は曲面に沿った成分をもたず、\(\nabla_{\dot\gamma}\dot\gamma=0\) なので、その上を歩く虫は左右にかじを切りません。測地線の短い弧は両端を結ぶ最短経路です。

試す：管の角度 \(v_0\) の点から、緯線と角 \(\psi\) をなす向きに測地線を出し、同じように出発する座標直線と比べてください。

半径 \(R=2\)、\(r=0.8\) のトーラスを、軸のまわりの角 \(u\) と管のまわりの角 \(v\) でパラメータ表示すると、測地線方程式は下の2つの方程式になります。その係数がトーラスのクリストッフェル記号です。平らな \((u,v)\) 座標では座標直線はまっすぐで測地線は曲がりますが、曲面上では逆になります。読み取り欄は座標直線がもつ横向きの加速度を示します。

トーラスは回転面なので、\(\rho\) を軸からの距離としてクレローの関係式 \(\rho\cos\psi=c\) がどの測地線に沿っても保存されます。角運動量保存の曲面版です。これが曲線の運命を決めます。\(|c|<R-r\) なら測地線は内側の赤道に届き、穴をくぐって巻き付きます。そうでなければ外側の赤道のまわりの帯の中を振動します。トーラスはガウス曲率で色分けしており、外側で正、内側で負です。""",
 [r"\begin{aligned}&\nabla_{\dot\gamma}\dot\gamma=0:\\&\quad\ddot u=\frac{2r\sin v}{R+r\cos v}\,\dot u\dot v\\&\quad\ddot v=-\frac{(R+r\cos v)\sin v}{r}\,\dot u^2\end{aligned}"],
 r"With \(R=2\) and \(r=0.8\), a geodesic starting on the outer equator with \(\psi=30^\circ\) has \(c=2.8\cos30^\circ\approx2.42>R-r=1.2\), so it oscillates about the outer equator and never reaches the inner one.",
 r"\(R=2\)、\(r=0.8\) で外側の赤道から \(\psi=30^\circ\) で出発する測地線は \(c=2.8\cos30^\circ\approx2.42>R-r=1.2\) なので、外側の赤道のまわりを振動し、内側の赤道には届きません。",
 r"Geodesics are only locally shortest: past a conjugate point, a longer geodesic can join the same two points as a shorter one, as the two arcs of a great circle do on a sphere.",
 r"測地線が最短なのは局所的にだけです。共役点を過ぎると、球面上の大円の2つの弧のように、同じ2点をより短い測地線とより長い測地線が結ぶことがあります。",
 'What does the connection correct?','接続は何を補正しますか？',
 r"It removes from the ordinary acceleration the part that only comes from the curved coordinates, leaving the acceleration a walker on the surface would feel.",r"通常の加速度から、曲がった座標から生じるだけの部分を取り除き、曲面上を歩く者が感じる加速度を残します。",
 [p('latitude',r'Starting tube angle \(v_0\) (°)',r'出発点の管の角度 \(v_0\)（°）',-170,170,5,20),p('heading',r'Heading \(\psi\) from the parallel (°)',r'緯線からの向き \(\psi\)（°）',-85,85,5,35),p('arc','Length traced','たどる長さ',.2,1,.05,.7)]),
L('gaussian','3. Gaussian curvature','3. ガウス曲率',
 r"""The graph \(z=\tfrac12(x^2+by^2)\) morphs from a bowl (\(b>0\)) through a parabolic cylinder (\(b=0\)) to a saddle (\(b<0\)). At each point the first fundamental form, with coefficients \(E=1+z_x^2\), \(F=z_xz_y\), \(G=1+z_y^2\), measures lengths on the surface, and the second, with \(L,M,N\) the second derivatives of \(z\) divided by \(\sqrt{1+z_x^2+z_y^2}\), measures how fast the unit normal turns.

Try: Drag the gold point across the surface or over the curvature map on the right; the arrow is the unit normal.

Their ratio is the shape operator, whose eigenvalues are the principal curvatures \(\kappa_1,\kappa_2\), and its determinant is the Gaussian curvature \(K=(LN-M^2)/(EG-F^2)=\kappa_1\kappa_2\). Positive \(K\) means the surface bends the same way in all directions, like a bowl or a sphere; negative \(K\) means it bends up one way and down the other, like a saddle; \(K=0\) means at least one direction is straight.

Gauss proved that \(K\), although defined through the bending in space, can be computed from \(E,F,G\) and their derivatives alone. This Theorema Egregium makes \(K\) intrinsic: a creature living on the surface could measure it without leaving, and bending a sheet of paper, which keeps all lengths, cannot change its \(K=0\). That is why a slice of pizza held curved across its width stays stiff along its length.""",
 r"""グラフ \(z=\tfrac12(x^2+by^2)\) は鉢型（\(b>0\)）から放物柱面（\(b=0\)）を経て鞍型（\(b<0\)）へ変形します。各点で第一基本形式は係数 \(E=1+z_x^2\)、\(F=z_xz_y\)、\(G=1+z_y^2\) で曲面上の長さを測り、第二基本形式は \(z\) の2階導関数を \(\sqrt{1+z_x^2+z_y^2}\) で割った \(L,M,N\) で単位法線の回る速さを測ります。

試す：金色の点を曲面の上か右の曲率図の上でドラッグしてください。矢印は単位法線です。

両者の比が形作用素で、その固有値が主曲率 \(\kappa_1,\kappa_2\)、行列式がガウス曲率 \(K=(LN-M^2)/(EG-F^2)=\kappa_1\kappa_2\) です。\(K\) が正なら、鉢や球面のように曲面はどの方向にも同じ向きに曲がります。負なら、鞍のように一方向には上に、他方向には下に曲がります。\(K=0\) なら少なくとも1つの方向はまっすぐです。

ガウスは、空間での曲がりを通じて定義される \(K\) が、\(E,F,G\) とその導関数だけから計算できることを証明しました。この驚異の定理により \(K\) は内在的です。曲面に住む生き物は外に出ずに \(K\) を測ることができ、長さをすべて保つ紙の曲げでは \(K=0\) は変わりません。ピザの一切れを幅方向に曲げて持つと長さ方向に垂れないのはこのためです。""",
 [('Gaussian curvature','ガウス曲率',r"K=\frac{LN-M^2}{EG-F^2}=\kappa_1\kappa_2"),
  ('On this surface','この曲面では',r"\begin{aligned}&z=\tfrac12(x^2+by^2):\\&\quad\ K=\frac{b}{(1+x^2+b^2y^2)^2}\end{aligned}")],
 r"At the origin \(E=G=1\), \(F=M=0\), \(L=1\) and \(N=b\), so \(K=b\). At \((x,y)=(0.5,0)\) with \(b=0.4\), \(E=1.25\), \(G=1\) and \(K=0.4/1.25^2=0.256\): the bowl flattens away from its bottom.",
 r"原点では \(E=G=1\)、\(F=M=0\)、\(L=1\)、\(N=b\) なので \(K=b\) です。\(b=0.4\) で \((x,y)=(0.5,0)\) では \(E=1.25\)、\(G=1\)、\(K=0.4/1.25^2=0.256\) で、鉢は底から離れると平らになっていきます。",
 r"\(K\) is intrinsic, but \(L\), \(M\) and \(N\) are not: they depend on how the surface sits in space. Only the combination \(LN-M^2\) divided by \(EG-F^2\) is unchanged by bending without stretching.",
 r"\(K\) は内在的ですが、\(L\)、\(M\)、\(N\) はそうではなく、曲面が空間にどう置かれているかに依存します。伸縮のない曲げで変わらないのは、\(LN-M^2\) を \(EG-F^2\) で割った組み合わせだけです。",
 r'Can bending without stretching change \(K\)?',r'伸縮なしの曲げで \(K\) は変わりますか？',
 r"No. By the Theorema Egregium, \(K\) depends only on the first fundamental form, which an isometric bending preserves.",r"いいえ。驚異の定理により \(K\) は第一基本形式だけで決まり、等長な曲げはそれを保つからです。",
 [p('saddle',r'Saddle amount (\(b=-\)saddle)',r'鞍の量（\(b=-\)鞍の量）',-1,1,.05,.4)]),
L('dg-frenet','4. The Frenet–Serret frame of a space curve','4. 空間曲線のフレネ・セレ標構',
 r"""A curve in space needs more than one number to describe how it bends. Parametrize it by arc length \(s\), so the velocity \(\mathbf T=\mathbf r'(s)\) is a unit vector. Its rate of change points toward the center of the turn: \(\mathbf T'=\kappa\mathbf N\), which defines the curvature \(\kappa\ge0\) and the unit normal \(\mathbf N\). The binormal \(\mathbf B=\mathbf T\times\mathbf N\) completes a right-handed orthonormal frame that rides along the curve.

Try: Choose a helix, a trefoil knot or Viviani's curve, the intersection of a sphere with a cylinder. Drag the gold point, or run the frame along the curve, and watch \(\kappa\) and \(\tau\) on the right.

\(\mathbf T\) and \(\mathbf N\) span the osculating plane, the plane the curve is momentarily turning in, and the osculating circle of radius \(1/\kappa\) lies in it. The torsion \(\tau\) measures how fast that plane twists about the tangent, \(\mathbf B'=-\tau\mathbf N\).

The Frenet–Serret equations below say how the whole frame rotates, and their content is a theorem: given any functions \(\kappa(s)>0\) and \(\tau(s)\), there is a curve with that curvature and torsion, unique up to a rigid motion. A plane curve is exactly one with \(\tau=0\). A helix has both constant, \(\kappa=a/(a^2+b^2)\) and \(\tau=b/(a^2+b^2)\) for radius \(a\) and pitch \(2\pi b\), and it is the only such curve. For curves given in any parameter the curvature and torsion come from the first three derivatives.""",
 r"""空間の曲線の曲がり方を表すには1つの数では足りません。弧長 \(s\) でパラメータ表示すると、速度 \(\mathbf T=\mathbf r'(s)\) は単位ベクトルです。その変化率は曲がりの中心を向き、\(\mathbf T'=\kappa\mathbf N\) となります。これが曲率 \(\kappa\ge0\) と単位主法線 \(\mathbf N\) を定めます。従法線 \(\mathbf B=\mathbf T\times\mathbf N\) を加えると、曲線に乗って動く右手系の正規直交標構ができます。

試す：らせん、三葉結び目、球面と円柱面の交線であるヴィヴィアーニの曲線から選んでください。金色の点をドラッグするか標構を曲線に沿って動かし、右の \(\kappa\) と \(\tau\) を見てください。

\(\mathbf T\) と \(\mathbf N\) は接触平面、つまり曲線がその瞬間に曲がっている平面を張り、半径 \(1/\kappa\) の接触円はその中にあります。捩率 \(\tau\) はこの平面が接線のまわりにねじれる速さを測り、\(\mathbf B'=-\tau\mathbf N\) です。

下のフレネ・セレの公式は標構全体の回り方を述べ、その内容は1つの定理です。任意の関数 \(\kappa(s)>0\) と \(\tau(s)\) に対して、その曲率と捩率をもつ曲線が剛体運動を除いて一意に存在します。平面曲線とはちょうど \(\tau=0\) の曲線です。らせんは両方が一定で、半径 \(a\)、ピッチ \(2\pi b\) なら \(\kappa=a/(a^2+b^2)\)、\(\tau=b/(a^2+b^2)\) で、そのような曲線はらせんだけです。任意のパラメータで与えられた曲線では、曲率と捩率は最初の3つの導関数から求まります。""",
 [('Frenet–Serret equations','フレネ・セレの公式',r"\frac{d}{ds}\begin{pmatrix}\mathbf T\\\mathbf N\\\mathbf B\end{pmatrix}=\begin{pmatrix}0&\kappa&0\\-\kappa&0&\tau\\0&-\tau&0\end{pmatrix}\begin{pmatrix}\mathbf T\\\mathbf N\\\mathbf B\end{pmatrix}"),
  ('Curvature','曲率',r"\kappa=\frac{|\mathbf r'\times\mathbf r''|}{|\mathbf r'|^3}"),
  ('Torsion','捩率',r"\tau=\frac{(\mathbf r'\times\mathbf r'')\cdot\mathbf r'''}{|\mathbf r'\times\mathbf r''|^2}")],
 r"For the helix \((\cos t,\sin t,0.35t)\), \(a=1\) and \(b=0.35\), so \(a^2+b^2=1.1225\), \(\kappa=1/1.1225\approx0.891\) and \(\tau=0.35/1.1225\approx0.312\). The radius of curvature is \(1.1225\), a little more than the radius \(1\) of the cylinder the helix is wound on.",
 r"らせん \((\cos t,\sin t,0.35t)\) では \(a=1\)、\(b=0.35\) なので \(a^2+b^2=1.1225\)、\(\kappa=1/1.1225\approx0.891\)、\(\tau=0.35/1.1225\approx0.312\) です。曲率半径は \(1.1225\) で、らせんが巻き付く円柱の半径 \(1\) より少し大きくなります。",
 r"The frame is defined only where \(\kappa>0\); at a point where the curve is momentarily straight, \(\mathbf N\) and \(\mathbf B\) can jump. The curvature and torsion here are computed from the curve by finite differences.",
 r"標構は \(\kappa>0\) の所でだけ定義されます。曲線が一瞬まっすぐになる点では \(\mathbf N\) と \(\mathbf B\) が跳ぶことがあります。ここでの曲率と捩率は曲線から差分で計算しています。",
 r'What does \(\tau=0\) everywhere mean?',r'至るところ \(\tau=0\) とはどういうことですか？',
 r"\(\mathbf B'=0\), so the binormal is constant and the curve stays in the fixed plane perpendicular to it: the curve is planar.",r"\(\mathbf B'=0\) なので従法線は一定で、曲線はそれに垂直な一定の平面にとどまります。曲線は平面曲線です。",
 [['curve','Curve','曲線',0,2,1,0,[['Helix','らせん'],['Trefoil knot','三葉結び目'],['Viviani','ヴィヴィアーニ']]],p('at','Point along the curve','曲線上の位置',0,1,.005,.3)]),
L('dg-principal','5. Principal curvatures and normal sections','5. 主曲率と法断面',
 r"""Cut a surface with a plane that contains the normal \(\mathbf n\) at a point and a tangent direction \(\mathbf w\). The cut is a plane curve, the normal section, and its signed curvature is the normal curvature \(\kappa_n(\mathbf w)=\mathrm{II}(\mathbf w,\mathbf w)/\mathrm I(\mathbf w,\mathbf w)\), the ratio of the second fundamental form to the first.

Try: Choose an ellipsoid, a torus or a hyperboloid, move the point with the sliders, and turn the direction by dragging along the graph of Euler's formula.

As \(\mathbf w\) turns, \(\kappa_n\) varies between a largest value \(\kappa_1\) and a smallest \(\kappa_2\), the principal curvatures, reached in two perpendicular principal directions \(\mathbf e_1,\mathbf e_2\). They are the eigenvalues and eigenvectors of the shape operator \(\mathrm I^{-1}\mathrm{II}\), the matrix that says how the normal turns as you move. Euler's formula then gives every normal curvature: \(\kappa_n=\kappa_1\cos^2\theta+\kappa_2\sin^2\theta\) for the direction at angle \(\theta\) from \(\mathbf e_1\). Their product is the Gaussian curvature \(K\) and their mean is the mean curvature \(H\).

At an elliptic point (\(K>0\)) all normal sections bend the same way; at a hyperbolic point (\(K<0\)) they bend both ways, and \(\kappa_n=0\) in two asymptotic directions; at a parabolic point one principal curvature is \(0\). The scene shows \(\mathbf n\), \(\mathbf e_1\), \(\mathbf e_2\) and the circle of curvature of the normal section, of radius \(1/|\kappa_n|\).""",
 r"""ある点の法線 \(\mathbf n\) と接方向 \(\mathbf w\) を含む平面で曲面を切ります。切り口は平面曲線で、法断面と呼ばれ、その符号付き曲率が法曲率 \(\kappa_n(\mathbf w)=\mathrm{II}(\mathbf w,\mathbf w)/\mathrm I(\mathbf w,\mathbf w)\)、つまり第二基本形式と第一基本形式の比です。

試す：楕円面、トーラス、双曲面から選び、スライダーで点を動かし、オイラーの公式のグラフに沿ってドラッグして方向を回してください。

\(\mathbf w\) を回すと、\(\kappa_n\) は最大値 \(\kappa_1\) と最小値 \(\kappa_2\) の間を動きます。これが主曲率で、互いに垂直な2つの主方向 \(\mathbf e_1,\mathbf e_2\) でとられます。それらは形作用素 \(\mathrm I^{-1}\mathrm{II}\)、つまり動いたときに法線がどう回るかを表す行列の固有値と固有ベクトルです。オイラーの公式はすべての法曲率を与えます。\(\mathbf e_1\) から角 \(\theta\) の方向について \(\kappa_n=\kappa_1\cos^2\theta+\kappa_2\sin^2\theta\) です。主曲率の積がガウス曲率 \(K\)、平均が平均曲率 \(H\) です。

楕円点（\(K>0\)）ではすべての法断面が同じ向きに曲がり、双曲点（\(K<0\)）では両方の向きに曲がり、2つの漸近方向で \(\kappa_n=0\) となります。放物点では主曲率の一方が \(0\) です。場面には \(\mathbf n\)、\(\mathbf e_1\)、\(\mathbf e_2\) と、半径 \(1/|\kappa_n|\) の法断面の曲率円を示しています。""",
 [('Normal curvature','法曲率',r"\begin{aligned}\kappa_n(\theta)&=\frac{\mathrm{II}(\mathbf w,\mathbf w)}{\mathrm I(\mathbf w,\mathbf w)}\\&=\kappa_1\cos^2\theta+\kappa_2\sin^2\theta\end{aligned}"),
  ('Gaussian and mean curvature','ガウス曲率と平均曲率',r"\begin{aligned}K&=\kappa_1\kappa_2\\H&=\tfrac12(\kappa_1+\kappa_2)\end{aligned}")],
 r"On the torus with tube radius \(r=0.6\) and center radius \(R=1.5\), the meridian circles of the tube have \(|\kappa|=1/r\approx1.67\), and on the outer equator the other principal curvature is \(1/(R+r)\approx0.48\), so \(K=\frac{1}{r(R+r)}\approx0.79\). On the inner equator it is \(-1/(R-r)\approx-1.11\) with the same sign convention, and \(K\approx-1.85\).",
 r"管の半径 \(r=0.6\)、中心の半径 \(R=1.5\) のトーラスでは、管の子午線の円は \(|\kappa|=1/r\approx1.67\) で、外側の赤道ではもう一方の主曲率は \(1/(R+r)\approx0.48\) なので \(K=\frac{1}{r(R+r)}\approx0.79\) です。内側の赤道では同じ符号の約束で \(-1/(R-r)\approx-1.11\) となり、\(K\approx-1.85\) です。",
 r"The sign of each principal curvature depends on which way \(\mathbf n\) points, but \(K\) does not. Where \(\kappa_1=\kappa_2\) (an umbilic point) every direction is principal.",
 r"各主曲率の符号は \(\mathbf n\) の向きによりますが、\(K\) はよりません。\(\kappa_1=\kappa_2\) となる点（臍点）では、どの方向も主方向です。",
 r'Why do the principal directions meet at right angles?',r'主方向が直交するのはなぜですか？',
 r"They are eigenvectors of the shape operator, which is self-adjoint with respect to the first fundamental form, and eigenvectors of a self-adjoint map for different eigenvalues are orthogonal.",r"主方向は形作用素の固有ベクトルで、形作用素は第一基本形式に関して自己随伴なので、異なる固有値に対する固有ベクトルは直交するからです。",
 [['surface','Surface','曲面',0,2,1,0,[['Ellipsoid','楕円面'],['Torus','トーラス'],['Hyperboloid','双曲面']]],p('u',r'Longitude \(u\) (°)',r'経度 \(u\)（°）',0,360,5,30),p('lat','Latitude','緯度',-1,1,.05,.3),p('dir',r'Direction \(\theta\) from \(\mathbf e_1\) (°)',r'\(\mathbf e_1\) からの方向 \(\theta\)（°）',0,180,5,30)]),
L('dg-gauss-bonnet','6. Theorema Egregium and Gauss–Bonnet','6. 驚異の定理とガウス・ボンネの定理',
 r"""On a flat plane the angles of a triangle add up to \(\pi\). On a curved surface a triangle whose sides are geodesics has angles adding up to \(\pi\) plus the total Gaussian curvature inside it, \(\alpha+\beta+\gamma=\pi+\iint_\triangle K\,dA\): the local Gauss–Bonnet theorem. On a sphere of radius \(R\) the curvature is \(K=1/R^2\) everywhere, so the angle excess equals the area divided by \(R^2\), a formula found by Girard in 1629.

Try: Drag the three corners: whatever the triangle, the point on the right stays on the diagonal.

The worked example is the octant triangle with corners on the three axes. Each angle is a right angle, so the sum is \(\tfrac{3\pi}2\) and the excess is \(\tfrac\pi2\); and the triangle is one eighth of the sphere, of area \(\tfrac18\cdot4\pi R^2=\tfrac\pi2R^2\), so \(\iint K\,dA=\tfrac\pi2\) as the theorem demands.

The angles and the area are measured on the surface, so a creature living on the sphere could detect its curvature by surveying triangles, which is the content of Gauss's Theorema Egregium: \(K\) is determined by the metric alone. Since a plane has \(K=0\) and a sphere does not, no map of the Earth can keep all distances true.

Summing over a triangulation of a whole closed surface gives the global Gauss–Bonnet theorem, \(\iint K\,dA=2\pi\chi\), with \(\chi=V-E+F\) the Euler characteristic: \(4\pi\) for any surface shaped like a sphere and \(0\) for any torus, however the surface is bent.""",
 r"""平面では三角形の角の和は \(\pi\) です。曲がった曲面では、辺が測地線である三角形の角の和は \(\pi\) に内部のガウス曲率の総和を足したもの \(\alpha+\beta+\gamma=\pi+\iint_\triangle K\,dA\) になります。局所的なガウス・ボンネの定理です。半径 \(R\) の球面では至るところ \(K=1/R^2\) なので、角の超過は面積を \(R^2\) で割ったものに等しくなります。1629年にジラールが見つけた公式です。

試す：3つの頂点をドラッグしてください。どんな三角形でも、右の点は対角線上にとどまります。

例題は3つの座標軸上に頂点をもつ8分の1球面の三角形です。どの角も直角なので和は \(\tfrac{3\pi}2\)、超過は \(\tfrac\pi2\) です。三角形は球面の8分の1で面積は \(\tfrac18\cdot4\pi R^2=\tfrac\pi2R^2\) なので、定理のとおり \(\iint K\,dA=\tfrac\pi2\) です。

角と面積は曲面上で測られるので、球面に住む生き物は三角形を測量して曲率を検出できます。これがガウスの驚異の定理の内容で、\(K\) は計量だけで決まります。平面は \(K=0\) で球面はそうでないので、地球の地図ですべての距離を正しく保つことはできません。

閉曲面全体の三角形分割について足し合わせると、大域的なガウス・ボンネの定理 \(\iint K\,dA=2\pi\chi\) が得られます。\(\chi=V-E+F\) はオイラー標数で、曲面をどう曲げても、球面の形の曲面では \(4\pi\)、トーラスでは \(0\) です。""",
 [('Geodesic triangle','測地三角形',r"\alpha+\beta+\gamma=\pi+\iint_\triangle K\,dA"),
  ('Angle excess','角の超過',r"\text{sphere: }\alpha+\beta+\gamma-\pi=\frac{\text{area}}{R^2}"),
  ('Closed surface','閉曲面',r"\iint_SK\,dA=2\pi\chi(S)")],
 r"For the octant triangle each angle is \(90^\circ\), so the excess is \(270^\circ-180^\circ=90^\circ=\tfrac\pi2\), and the area is \(\tfrac\pi2R^2\). For the torus of experiment 2, \(K=\frac{\cos v}{r(R+r\cos v)}\) and \(dA=r(R+r\cos v)\,du\,dv\), so \(\iint K\,dA=\int_0^{2\pi}\!\int_{-\pi}^{\pi}\cos v\,dv\,du=0=2\pi\chi\), with \(\chi=0\).",
 r"8分の1球面の三角形ではどの角も \(90^\circ\) なので、超過は \(270^\circ-180^\circ=90^\circ=\tfrac\pi2\)、面積は \(\tfrac\pi2R^2\) です。実験2のトーラスでは \(K=\frac{\cos v}{r(R+r\cos v)}\)、\(dA=r(R+r\cos v)\,du\,dv\) なので、\(\iint K\,dA=\int_0^{2\pi}\!\int_{-\pi}^{\pi}\cos v\,dv\,du=0=2\pi\chi\) で、\(\chi=0\) です。",
 r"The local theorem needs the sides to be geodesics; for other curves a boundary term \(\oint\kappa_g\,ds\), the geodesic curvature, is added. Three corners bound two triangles on a sphere; the one shown is the one whose angles are all less than \(\pi\).",
 r"局所的な定理には辺が測地線であることが必要です。それ以外の曲線では、測地曲率の境界項 \(\oint\kappa_g\,ds\) が加わります。球面上の3つの頂点は2つの三角形を囲みます。ここで示すのは、どの角も \(\pi\) より小さい方です。",
 r'Why does the angle excess not depend on \(R\)?',r'角の超過が \(R\) によらないのはなぜですか？',
 r"Scaling the sphere by \(R\) multiplies the area by \(R^2\) and divides \(K\) by \(R^2\), so \(\iint K\,dA\) is unchanged; the angles do not change under scaling either.",r"球面を \(R\) 倍すると面積は \(R^2\) 倍、\(K\) は \(1/R^2\) 倍になるので \(\iint K\,dA\) は変わりません。角も拡大縮小では変わりません。",
 [p('R',r'Radius \(R\)',r'半径 \(R\)',.6,1.6,.1,1)])])

add_expansion('statistical-mechanics','Statistical mechanics: microstates and temperature','統計力学：ミクロ状態と温度','Boltzmann weights, partition functions, and random walks.','ボルツマン重み・分配関数・ランダムウォークを探ります。','physics','Probability and energy','確率とエネルギー','OpenStax · University Physics, Volume 2','https://openstax.org/details/books/university-physics-volume-2',[
L('boltzmann','1. Boltzmann weights','1. ボルツマン重み','Raise \\(T\\) and watch high-energy states become more probable.','温度\\(T\\)を上げ、高エネルギー状態の確率が増える様子を見ます。',r'p_i=\frac{e^{-E_i/(k_BT)}}{Z}','The partition function \\(Z\\) normalizes all state weights.','分配関数\\(Z\\)はすべての状態の重みを規格化します。','The two-level model omits interactions and degeneracy.','二準位モデルは相互作用と縮退を無視します。','What happens as \\(T\\) approaches zero?','\\(T\\)が0に近づくとどうなりますか？','The lowest-energy state dominates.','最低エネルギー状態が支配的になります。',[p('temperature','Temperature \\(T\\)','温度 \\(T\\)',.2,5,.1,1),p('gap','Energy gap \\(\\Delta E\\)','エネルギー差 \\(\\Delta E\\)',.2,3,.1,1)]),
L('partition','2. Partition function','2. 分配関数','Compare free-energy changes as the number of accessible states grows.','利用可能な状態数を増やし、自由エネルギーの変化を比べます。',r'Z=\sum_i e^{-E_i/(k_BT)},\qquad F=-k_BT\ln Z','Adding accessible states lowers the free energy at fixed temperature.','固定温度で状態を増やすと自由エネルギーは下がります。','The state list is finite and chosen for visualization.','状態リストは有限で、可視化用に選ばれています。','Why does multiplicity matter?','多重度が重要なのはなぜですか？','More microstates contribute more terms to Z.','より多くのミクロ状態がZに項を加えるためです。',[p('states','Accessible states','利用可能な状態数',2,20,1,8),p('temperature','Temperature \\(T\\)','温度 \\(T\\)',.2,5,.1,1)]),
L('random-walk','3. Random walk and diffusion','3. ランダムウォークと拡散','Increase the number of steps \\(N\\) and inspect the spreading distribution.','歩数\\(N\\)を増やし、分布の広がりを調べます。',r'\langle x^2\rangle=Nt\,\ell^2\quad\text{(one-dimensional scaling)}','The root-mean-square displacement grows like \\(\\sqrt{N}\\).','二乗平均平方根変位は\\(\\sqrt{N}\\)に比例します。','One realization fluctuates around the ensemble scaling law.','1つの実現値は集団のスケーリング則のまわりで揺らぎます。','What grows linearly with \\(N\\)?','\\(N\\)に比例して増えるものは？','The mean-square displacement, not the displacement itself.','変位そのものではなく平均二乗変位です。',[p('steps','Step count \\(N\\)','歩数 \\(N\\)',10,200,1,80),p('bias','Step bias','歩行バイアス',-1,1,.05,0)])])

# Next expansion batch: analysis and stochastic processes.
add_expansion('measure-theory','Measure theory: size, approximation, and convergence','測度論：大きさ・近似・収束',r"""Measure theory answers a question that looks too simple to need answering: how big is a set? Length, area, volume and probability are all measures, functions \(\mu\) that assign a size to sets and are countably additive, \(\mu\big(\bigcup A_k\big)=\sum\mu(A_k)\) for disjoint \(A_k\).

Lebesgue measure on the line is built in two steps. The outer measure \(\lambda^*(A)=\inf\{\sum|I_k|:A\subseteq\bigcup I_k\}\) covers a set by countably many intervals, and Carathéodory's criterion picks out the measurable sets, those that split every other set additively. On them \(\lambda^*\) is a measure. Strange sets live here: the rationals and the Cantor set have measure \(0\), although the Cantor set is uncountable, and assuming the axiom of choice there are sets, such as Vitali's, that cannot be measured at all.

The Lebesgue integral then slices the range of a function instead of its domain, \(\int f=\int_0^\infty\lambda\{f\ge y\}\,dy\) for \(f\ge0\), and approximates \(f\) from below by simple functions. Its strength is the limit theorems. The monotone convergence theorem and the dominated convergence theorem say when \(\lim\int f_n=\int\lim f_n\), and Fubini's and Tonelli's theorems say when a double integral can be computed one variable at a time, in either order. Each theorem has hypotheses, and each hypothesis is there because a counterexample breaks the conclusion without it.

The experiments compare Riemann and Lebesgue sums, build simple functions, watch mass escape, construct the Cantor set, test the convergence theorems against their counterexamples, and slice a surface both ways. The site's guides to Lebesgue integration, its laboratory, and the comparison of Lebesgue and Riemann integration are linked at the end of this page.""",r"""測度論は、答えるまでもなさそうに見える問い、つまり集合はどれくらい大きいかに答えます。長さ、面積、体積、確率はどれも測度で、集合に大きさを割り当てる関数 \(\mu\) のうち、互いに素な \(A_k\) について可算加法性 \(\mu\big(\bigcup A_k\big)=\sum\mu(A_k)\) をもつものです。

直線上のルベーグ測度は2段階で作られます。外測度 \(\lambda^*(A)=\inf\{\sum|I_k|:A\subseteq\bigcup I_k\}\) は集合を可算個の区間で覆い、カラテオドリの判定法が可測集合、つまり他のどの集合も加法的に分ける集合を選び出します。その上で \(\lambda^*\) は測度になります。ここには奇妙な集合が住んでいます。有理数全体やカントール集合は測度 \(0\) で、しかもカントール集合は非可算です。選択公理を仮定すると、ヴィタリの集合のように、まったく測れない集合もあります。

ルベーグ積分は関数の定義域ではなく値域を切り分け、\(f\ge0\) について \(\int f=\int_0^\infty\lambda\{f\ge y\}\,dy\) とし、\(f\) を下から単関数で近似します。その強みは極限定理にあります。単調収束定理と優収束定理は \(\lim\int f_n=\int\lim f_n\) が成り立つ場合を述べ、フビニとトネリの定理は2重積分を1変数ずつ、どちらの順序でも計算してよい場合を述べます。どの定理にも仮定があり、どの仮定も、それがないと結論を壊す反例があるから置かれています。

ここでの実験では、リーマン和とルベーグ和を比べ、単関数を作り、質量が逃げる様子を見て、カントール集合を作り、収束定理を反例と突き合わせ、曲面を両方向に切ります。このサイトのルベーグ積分の解説、その実験室、ルベーグ積分とリーマン積分の比較へのリンクは、このページの最後にあります。""",'analysis','Real analysis: sequences, series, the Riemann integral and countable sets','実解析：数列、級数、リーマン積分、可算集合','MIT OpenCourseWare · Measure and Integration','https://ocw.mit.edu/courses/18-125-measure-and-integration-fall-2003/',[
L('partitions','1. Two ways to measure area','1. 面積を測る二つの方法',
 r"""Riemann's integral cuts the domain: split \([0,1]\) into \(n\) equal pieces, take the least value of \(f\) on each, and add up the rectangles. Lebesgue's integral cuts the range instead. Split the values into levels \(y_k=k/n\), and for each level measure the set \(\{f\ge y_k\}\) of points where \(f\) reaches it; then add \(\Delta y\cdot\lambda\{f\ge y_k\}\). The right panel draws exactly these horizontal strips.

Try: Drag the gold level to see one superlevel set marked on the axis.

For each level the set \(\{f\ge y\}\) may be one interval or several, or for a wild function a scattered set with no interval in it; the Lebesgue sum needs only its total length, which is why the method works for functions that Riemann's cannot handle, such as the indicator of the rationals.

The two lower sums are different numbers for each \(n\), but here, for a continuous \(f\), both approach the same integral from below, about \(0.553\). The identity behind the right panel is the layer-cake formula \(\int f\,dx=\int_0^\infty\lambda\{f\ge y\}\,dy\) for \(f\ge0\): the area under the graph, sliced horizontally.

The Lebesgue sum with \(n\) levels is exactly the integral of \(\lfloor nf\rfloor/n\), the function rounded down to the nearest level, which is a simple function, a finite combination of indicators of measurable sets. Defining \(\int f\) as the supremum of the integrals of such simple functions below \(f\) is the construction of the Lebesgue integral, and the next experiment carries it out for \(\sqrt x\).""",
 r"""リーマン積分は定義域を切ります。\([0,1]\) を \(n\) 等分し、各部分での \(f\) の最小値をとって長方形を足し合わせます。ルベーグ積分は代わりに値域を切ります。値を水準 \(y_k=k/n\) に分け、各水準について \(f\) がそこに届く点の集合 \(\{f\ge y_k\}\) を測り、\(\Delta y\cdot\lambda\{f\ge y_k\}\) を足します。右の図はまさにこの水平な帯を描いています。

試す：金色の水準をドラッグすると、1つの上位集合が軸上に示されます。

各水準で集合 \(\{f\ge y\}\) は1つの区間のこともいくつかの区間のこともあり、荒い関数なら区間を1つも含まない散らばった集合のこともありますが、ルベーグ和に必要なのはその全長だけです。有理数の指示関数のようにリーマンの方法で扱えない関数にもこの方法が使えるのはそのためです。

2つの下和は各 \(n\) で異なる数ですが、ここでは連続な \(f\) なので、どちらも下から同じ積分、約 \(0.553\) に近づきます。右の図の背後にある恒等式は、\(f\ge0\) についての層状ケーキの公式 \(\int f\,dx=\int_0^\infty\lambda\{f\ge y\}\,dy\)、つまりグラフの下の面積を水平に切ったものです。

\(n\) 段のルベーグ和はちょうど \(\lfloor nf\rfloor/n\)、つまり関数を最も近い水準へ切り下げたものの積分で、これは単関数、つまり可測集合の指示関数の有限個の組み合わせです。\(f\) の下にあるそのような単関数の積分の上限として \(\int f\) を定めるのがルベーグ積分の構成で、次の実験では \(\sqrt x\) についてそれを実行します。""",
 [r"\begin{aligned}&\sum_{k=1}^{n}\frac1n\,\lambda\{f\ge k/n\}=\int\frac{\lfloor nf\rfloor}{n}\,dx\\&\quad\to\ \int f\,dx=\int_0^\infty\lambda\{f\ge y\}\,dy\end{aligned}"],
 r"For \(f(x)=x\) on \([0,1]\) with \(n=4\): the sets \(\{x\ge k/4\}\) have lengths \(\tfrac34,\tfrac12,\tfrac14,0\), so the Lebesgue sum is \(\tfrac14(\tfrac34+\tfrac12+\tfrac14+0)=\tfrac38\), the same as the Riemann lower sum for this increasing function, and both tend to \(\tfrac12\).",
 r"\([0,1]\) 上の \(f(x)=x\) で \(n=4\) のとき、集合 \(\{x\ge k/4\}\) の長さは \(\tfrac34,\tfrac12,\tfrac14,0\) なので、ルベーグ和は \(\tfrac14(\tfrac34+\tfrac12+\tfrac14+0)=\tfrac38\) です。この増加関数ではリーマン下和と同じで、どちらも \(\tfrac12\) に近づきます。",
 r"A picture of rectangles does not prove measurability: the Lebesgue sum needs every set \(\{f\ge y\}\) to have a length, which is the definition of a measurable function.",
 r"長方形の図だけでは可測性は証明できません。ルベーグ和にはすべての集合 \(\{f\ge y\}\) が長さをもつことが必要で、それが可測関数の定義です。",
 'What is being refined in the Lebesgue sum?','ルベーグ和では何を細かくしているのですか？',
 r"The levels of the range: the values are sorted into bands, and only the measures \(\lambda\{f\ge y_k\}\) of the corresponding sets in the domain are needed.",r"値域の水準です。値を帯に振り分け、それに対応する定義域の集合の測度 \(\lambda\{f\ge y_k\}\) だけが必要になります。",
 [p('resolution',r'Partition resolution \(n\)',r'分割の細かさ \(n\)',2,24,1,8)]),
L('simple-functions','2. Simple-function approximation','2. 単関数近似',
 r"""A simple function takes finitely many values, each on a measurable set: \(s=\sum_kc_k\mathbf 1_{A_k}\), with integral \(\int s=\sum_kc_k\lambda(A_k)\). Every nonnegative measurable function is the increasing limit of simple functions, and the standard construction rounds the value down to the grid \(2^{-n}\mathbb Z\) (in general also capping it at \(n\)). For \(f(x)=\sqrt x\) on \([0,1]\) this gives \(s_n(x)=2^{-n}\lfloor2^n\sqrt x\rfloor\).

Try: Drag the gold handle under the bars to change the level.

Each step of \(s_n\) sits on a preimage, the set where \(\sqrt x\) lies in a value band, here the interval \([k^2/4^n,(k+1)^2/4^n)\), marked on the axis: the steps are narrow where \(\sqrt x\) is steep and wide where it is flat, the opposite of a Riemann partition. Passing from level \(n\) to \(n+1\) halves each band, so \(s_{n+1}\ge s_n\) everywhere, and \(0\le\sqrt x-s_n(x)<2^{-n}\), so the convergence is uniform here.

The integrals can be computed exactly: \(\int s_n=\sum_{k<2^n}\frac k{2^n}\cdot\frac{2k+1}{4^n}\), which increases to \(\int_0^1\sqrt x\,dx=\tfrac23\), shown in the right panel. Because the approximations increase pointwise, the monotone convergence theorem guarantees \(\int s_n\to\int f\) for every nonnegative measurable \(f\), bounded or not, and this is how the integral is defined: \(\int f=\sup\{\int s:0\le s\le f,\ s\text{ simple}\}\). The definition does not depend on the particular sequence, and any increasing sequence of simple functions with limit \(f\) gives the same value.""",
 r"""単関数とは、それぞれ可測集合の上で有限個の値をとる関数 \(s=\sum_kc_k\mathbf 1_{A_k}\) で、積分は \(\int s=\sum_kc_k\lambda(A_k)\) です。負でない可測関数はどれも単関数の増加極限で、標準的な構成では値を格子 \(2^{-n}\mathbb Z\) に切り下げます（一般には \(n\) で頭打ちにもします）。\([0,1]\) 上の \(f(x)=\sqrt x\) では \(s_n(x)=2^{-n}\lfloor2^n\sqrt x\rfloor\) となります。

試す：棒の下の金色のハンドルをドラッグするとレベルが変わります。

\(s_n\) の各段は逆像、つまり \(\sqrt x\) がある値の帯に入る集合の上にあり、ここでは区間 \([k^2/4^n,(k+1)^2/4^n)\) で、軸上に示しています。段は \(\sqrt x\) が急なところで狭く、平らなところで広く、リーマンの分割とは逆です。レベル \(n\) から \(n+1\) に進むと各帯が半分になるので、いたるところで \(s_{n+1}\ge s_n\) で、\(0\le\sqrt x-s_n(x)<2^{-n}\) なのでここでは一様収束です。

積分は正確に計算でき、\(\int s_n=\sum_{k<2^n}\frac k{2^n}\cdot\frac{2k+1}{4^n}\) は \(\int_0^1\sqrt x\,dx=\tfrac23\) へ増加します。右の図に示しました。近似は各点で増加するので、単調収束定理により、有界であってもなくても、負でない可測関数 \(f\) すべてで \(\int s_n\to\int f\) が保証されます。積分はこうして定義されます：\(\int f=\sup\{\int s:0\le s\le f,\ s\text{ は単関数}\}\)。この定義は特定の列によらず、極限が \(f\) となる単関数の増加列ならどれも同じ値を与えます。""",
 [('Rounding down','切り下げ',r"s_n(x)=2^{-n}\left\lfloor 2^n\sqrt{x}\right\rfloor\nearrow\sqrt{x}"),
  ('Integrals','積分',r"\int s_n=\sum_{k=0}^{2^n-1}\frac{k}{2^n}\cdot\frac{2k+1}{4^n}\ \nearrow\ \frac23")],
 r"At level \(n=1\), \(s_1\) is \(0\) on \([0,\tfrac14)\) and \(\tfrac12\) on \([\tfrac14,1]\), so \(\int s_1=\tfrac12\cdot\tfrac34=\tfrac38\). At \(n=2\), \(\int s_2=\tfrac14\cdot\tfrac3{16}+\tfrac12\cdot\tfrac5{16}+\tfrac34\cdot\tfrac7{16}=\tfrac{34}{64}\approx0.531\), still \(0.135\) short of \(\tfrac23\).",
 r"レベル \(n=1\) では \(s_1\) は \([0,\tfrac14)\) で \(0\)、\([\tfrac14,1]\) で \(\tfrac12\) なので、\(\int s_1=\tfrac12\cdot\tfrac34=\tfrac38\) です。\(n=2\) では \(\int s_2=\tfrac14\cdot\tfrac3{16}+\tfrac12\cdot\tfrac5{16}+\tfrac34\cdot\tfrac7{16}=\tfrac{34}{64}\approx0.531\) で、まだ \(\tfrac23\) に \(0.135\) 届きません。",
 r"Monotone increase is a property of this dyadic construction, not of every approximation scheme; a sequence that sometimes decreases still converges here but needs a different theorem.",
 r"単調増加はこの2進の構成の性質で、どの近似法にも成り立つわけではありません。ときどき減少する列もここでは収束しますが、別の定理が必要です。",
 'Why does the area never overshoot?','面積が決して超過しないのはなぜですか？',
 r"Each \(s_n\) rounds the function value down, so \(s_n\le f\) and \(\int s_n\le\int f\) at every level.",r"各 \(s_n\) は関数の値を切り下げるので、どのレベルでも \(s_n\le f\)、\(\int s_n\le\int f\) です。",
 [p('resolution',r'Approximation level \(n\)',r'近似レベル \(n\)',0,8,1,3)]),
L('convergence','3. A convergence warning','3. 収束への注意',
 r"""Pointwise convergence is not enough to move a limit through an integral. The sequence \(f_n=n\,\mathbf 1_{(0,1/n)}\) is a rectangle of height \(n\) and width \(1/n\), so \(\int_0^1f_n=1\) for every \(n\). Yet at each fixed \(x>0\), \(f_n(x)=0\) as soon as \(1/n\le x\), that is for \(n\ge1/x\), so \(f_n\to0\) pointwise on \((0,1]\), and the limit has integral \(0\).

Try: Drag the gold point: the right panel shows the values \(f_n(x)\) falling to zero after a while, while the integrals, the orange dots, stay at \(1\).

The mass has not disappeared; it has escaped into a spike that becomes ever taller and thinner at \(0\). The theorems that do allow the exchange rule this out. Monotone convergence needs \(0\le f_1\le f_2\le\dots\), and this sequence is not monotone. Dominated convergence needs one integrable function \(g\) with \(|f_n|\le g\) for all \(n\); the smallest candidate is the envelope \(\sup_nf_n\), the dashed curve, which equals \(\lceil1/x\rceil-1\approx1/x\), and \(\int_0^1dx/x=\infty\).

What does survive is Fatou's lemma, \(\int\liminf f_n\le\liminf\int f_n\), here \(0\le1\): mass can be lost in the limit, never created. The same escape can happen sideways, a bump sliding off to infinity, which experiment 5 shows together with the theorems themselves.""",
 r"""極限を積分の中へ通すには、各点収束だけでは足りません。列 \(f_n=n\,\mathbf 1_{(0,1/n)}\) は高さ \(n\)、幅 \(1/n\) の長方形なので、どの \(n\) でも \(\int_0^1f_n=1\) です。ところが \(x>0\) を固定すると、\(1/n\le x\)、つまり \(n\ge1/x\) となったとたん \(f_n(x)=0\) なので、\((0,1]\) 上で各点で \(f_n\to0\) となり、極限の積分は \(0\) です。

試す：金色の点をドラッグすると、右の図で値 \(f_n(x)\) がしばらくして \(0\) に落ちるのに、積分（橙の点）は \(1\) のままであることがわかります。

質量は消えたのではなく、\(0\) でますます高く細くなる尖りへ逃げたのです。交換を許す定理はこれを排除します。単調収束定理には \(0\le f_1\le f_2\le\dots\) が必要ですが、この列は単調ではありません。優収束定理には、すべての \(n\) で \(|f_n|\le g\) となる1つの可積分関数 \(g\) が必要です。最小の候補は包絡 \(\sup_nf_n\)（破線）で、これは \(\lceil1/x\rceil-1\approx1/x\) に等しく、\(\int_0^1dx/x=\infty\) です。

生き残るのはファトゥの補題 \(\int\liminf f_n\le\liminf\int f_n\) で、ここでは \(0\le1\) です。極限で質量は失われることはあっても、生まれることはありません。同じ逃げ方は横向きにも起こり、山が無限遠へ滑っていきます。実験5でそれを定理そのものとあわせて示します。""",
 [('Sequence','関数列',r"f_n(x)=n\,\mathbf 1_{(0,1/n)}(x)"),
  ('Limit and integrals','極限と積分',r"\begin{aligned}&f_n\to0\ \text{pointwise}\\&\int_0^1f_n\,dx=1\end{aligned}"),
  ('Envelope','包絡',r"\sup_nf_n\approx\frac1x\notin L^1")],
 r"At \(x=0.3\): \(f_1(0.3)=1\), \(f_2(0.3)=2\), \(f_3(0.3)=3\), and from \(n=4\) on, \(1/n<0.3\) so \(f_n(0.3)=0\). The integrals are \(1,1,1,\dots\) throughout.",
 r"\(x=0.3\) では \(f_1(0.3)=1\)、\(f_2(0.3)=2\)、\(f_3(0.3)=3\) で、\(n=4\) 以降は \(1/n<0.3\) なので \(f_n(0.3)=0\) です。積分はずっと \(1,1,1,\dots\) です。",
 r"The sequence is not dominated by one integrable envelope independent of \(n\); uniform boundedness on a set of finite measure would be enough, and it fails too.",
 r"この列は \(n\) に依存しない1つの可積分な包絡で支配されていません。有限測度の集合上で一様有界であれば十分ですが、それも成り立ちません。",
 'Which quantity refuses to converge to the integral of the limit?','極限関数の積分へ収束しない量は？',
 r"The integrals: \(\int f_n=1\) for all \(n\) although the pointwise limit is \(0\), whose integral is \(0\).",r"積分です。各点極限は \(0\) でその積分は \(0\) なのに、すべての \(n\) で \(\int f_n=1\) です。",
 [p('n',r'Sequence index \(n\)',r'列の添字 \(n\)',1,40,1,8)]),
L('mt-cantor','4. Outer measure, the Cantor set and a non-measurable set','4. 外測度・カントール集合・可測でない集合',
 r"""Lebesgue measure starts from covers. The outer measure of any \(A\subseteq\mathbb R\) is \(\lambda^*(A)=\inf\sum_k|I_k|\), the least total length of a countable family of intervals covering \(A\). It is defined for every set, monotone and countably subadditive, but not additive on all sets.

Try: Raise the stage \(n\) and watch the total length of the intervals shrink toward \(0\).

Carathéodory's construction keeps the sets \(E\) that split every test set additively, \(\lambda^*(A)=\lambda^*(A\cap E)+\lambda^*(A\setminus E)\) for all \(A\); these measurable sets form a \(\sigma\)-algebra containing the intervals, and on it \(\lambda^*\) is countably additive. That is Lebesgue measure, and the same extension theorem builds probability measures from their values on simple events.

Covers already show how small a set can be. The rationals can be listed \(q_1,q_2,\dots\) and covered by intervals of lengths \(\varepsilon/2^k\), so \(\lambda^*(\mathbb Q)\le\varepsilon\) for every \(\varepsilon\): every countable set has measure \(0\).

The Cantor set is subtler. Removing open middle thirds leaves at stage \(n\) a set \(C_n\) of \(2^n\) intervals of length \(3^{-n}\), drawn at the top, and these cover the Cantor set \(C=\bigcap C_n\) with total length \((2/3)^n\to0\), so \(\lambda(C)=0\). Yet \(C\) is uncountable: its points are exactly the numbers with a base-3 expansion using only the digits \(0\) and \(2\), and turning each \(2\) into a binary \(1\) maps \(C\) onto \([0,1]\). That map is the Cantor function \(c\), which climbs from \(0\) to \(1\) while being constant on every removed interval, so \(c'=0\) almost everywhere and \(\int_0^1c'=0\ne c(1)-c(0)\).

Finally, measurability is a real restriction. Vitali chose one point from each class of \([0,1)\) modulo the rationals; the rational translates \(V+q\), \(q\in[-1,1]\cap\mathbb Q\), are disjoint, cover \([0,1]\) and lie in \([-1,2]\), so \(1\le\sum_q\lambda(V)\le3\), which no value of \(\lambda(V)\) satisfies. The right panel lets you try.""",
 r"""ルベーグ測度は覆いから始まります。任意の \(A\subseteq\mathbb R\) の外測度 \(\lambda^*(A)=\inf\sum_k|I_k|\) は、\(A\) を覆う可算個の区間の族の全長の最小値です。これはすべての集合で定義され、単調で可算劣加法的ですが、すべての集合の上で加法的ではありません。

試す：段階 \(n\) を上げ、区間の長さの合計が \(0\) に近づく様子を見てください。

カラテオドリの構成は、どの試験集合も加法的に分ける集合 \(E\)、つまりすべての \(A\) で \(\lambda^*(A)=\lambda^*(A\cap E)+\lambda^*(A\setminus E)\) となる集合だけを残します。これらの可測集合は区間を含む \(\sigma\) 加法族をなし、その上で \(\lambda^*\) は可算加法的です。これがルベーグ測度で、同じ拡張定理が、単純な事象での値から確率測度を作ります。

覆いを使うと、集合がどれほど小さくなれるかがすでにわかります。有理数は \(q_1,q_2,\dots\) と並べられ、長さ \(\varepsilon/2^k\) の区間で覆えるので、どの \(\varepsilon\) でも \(\lambda^*(\mathbb Q)\le\varepsilon\) です。可算集合はどれも測度 \(0\) です。

カントール集合はもっと微妙です。開いた中央の3分の1を取り除くと、段階 \(n\) では長さ \(3^{-n}\) の \(2^n\) 個の区間からなる集合 \(C_n\) が残ります（上の図）。これらはカントール集合 \(C=\bigcap C_n\) を全長 \((2/3)^n\to0\) で覆うので、\(\lambda(C)=0\) です。それなのに \(C\) は非可算です。\(C\) の点はちょうど数字 \(0\) と \(2\) だけを使う3進展開をもつ数で、各 \(2\) を2進の \(1\) に変えると \(C\) は \([0,1]\) の上に写るからです。この写像がカントール関数 \(c\) で、取り除いたどの区間の上でも一定なのに \(0\) から \(1\) まで上がります。したがってほとんどいたるところで \(c'=0\) で、\(\int_0^1c'=0\ne c(1)-c(0)\) です。

最後に、可測性は本当の制限です。ヴィタリは有理数を法とする \([0,1)\) の各類から1点ずつ選びました。有理数による平行移動 \(V+q\)（\(q\in[-1,1]\cap\mathbb Q\)）は互いに素で、\([0,1]\) を覆い、\([-1,2]\) に入るので \(1\le\sum_q\lambda(V)\le3\) となりますが、これを満たす \(\lambda(V)\) の値はありません。右の図で試せます。""",
 [('Outer measure','外測度',r"\lambda^*(A)=\inf\Big\{\sum_k|I_k|:A\subseteq\bigcup_kI_k\Big\}"),
  ('Cantor set','カントール集合',r"\lambda(C)=\lim_n\Big(\frac23\Big)^n=0"),
  ("Vitali's set",'ヴィタリの集合',r"1\le\sum_{q\in\mathbb Q\cap[-1,1]}\lambda(V+q)\le3")],
 r"\(\tfrac14=0.0202\ldots_3\) uses only the digits \(0\) and \(2\), so it lies in the Cantor set, although it is not an endpoint of any removed interval, and \(c(\tfrac14)=0.0101\ldots_2=\tfrac13\). After \(5\) stages the cover has \(32\) intervals of total length \((2/3)^5\approx0.132\); after \(10\), \(1024\) intervals of total length about \(0.0173\).",
 r"\(\tfrac14=0.0202\ldots_3\) は数字 \(0\) と \(2\) だけを使うのでカントール集合に入ります。取り除いたどの区間の端点でもないにもかかわらずです。そして \(c(\tfrac14)=0.0101\ldots_2=\tfrac13\) です。\(5\) 段階後の覆いは全長 \((2/3)^5\approx0.132\) の \(32\) 個の区間、\(10\) 段階後は全長約 \(0.0173\) の \(1024\) 個の区間です。",
 r"Vitali's set exists only with the axiom of choice; no explicit formula describes it, and the picture of translates is schematic. Every set you can write down concretely, open, closed or a countable combination of these, is measurable.",
 r"ヴィタリの集合は選択公理があってはじめて存在し、具体的な式では書けません。平行移動の図は模式的なものです。具体的に書き下せる集合、つまり開集合、閉集合、それらの可算回の組み合わせはどれも可測です。",
 r'How can the Cantor set have measure \(0\) and still be uncountable?',r'カントール集合が測度 \(0\) なのに非可算でありうるのはなぜですか？',
 r"Measure counts length, not points. The covers \(C_n\) have total length \((2/3)^n\to0\), while the digit map \(0,2\mapsto0,1\) sends \(C\) onto \([0,1]\), so \(C\) has as many points as \([0,1]\).",r"測度が数えるのは点ではなく長さだからです。覆い \(C_n\) の全長は \((2/3)^n\to0\) ですが、数字の写像 \(0,2\mapsto0,1\) は \(C\) を \([0,1]\) の上に写すので、\(C\) の点は \([0,1]\) と同じだけあります。",
 [p('level',r'Construction stage \(n\)',r'構成の段階 \(n\)',0,10,1,4),p('x',r'Point \(x\)',r'点 \(x\)',0,1,.001,.25),p('guess',r'Trial value of \(\lambda(V)\)',r'\(\lambda(V)\) の試しの値',0,.2,.005,.05)]),
L('mt-limits','5. Monotone and dominated convergence, and why their hypotheses are needed','5. 単調収束定理と優収束定理、そして仮定が必要な理由',
 r"""Two theorems say when \(\lim\int f_n=\int\lim f_n\). The monotone convergence theorem: if \(0\le f_1\le f_2\le\dots\) and \(f_n\to f\) pointwise, then \(\int f_n\to\int f\), finite or not. Proof: \(\int f_n\) increases to some \(L\le\int f\). For the reverse, take a simple \(s\le f\) and \(t<1\); the sets \(E_n=\{f_n\ge ts\}\) increase to the whole space, so \(\int f_n\ge t\int_{E_n}s\to t\int s\) by continuity of measure, and letting \(t\to1\) and taking the supremum over \(s\) gives \(L\ge\int f\).

Try: Choose a sequence to see each theorem at work and each hypothesis fail.

The dominated convergence theorem: if \(f_n\to f\) pointwise and \(|f_n|\le g\) for one integrable \(g\), then \(\int|f_n-f|\to0\) and \(\int f_n\to\int f\). Proof: apply Fatou's lemma, \(\int\liminf h_n\le\liminf\int h_n\) for \(h_n\ge0\), itself a consequence of monotone convergence, to the nonnegative functions \(2g-|f_n-f|\).

\(\min(n,x^{-1/2})\) increases to an unbounded function, and the integrals \(2-\frac1n\) still converge to \(2\). \(\mathbf 1_{[n,\infty)}\) decreases to \(0\), but every integral is infinite: the decreasing version of the theorem needs \(\int f_1<\infty\). \(e^{-x}\cos(x/n)\) is neither positive nor monotone, but \(e^{-x}\) dominates it, and the integrals \(\frac{n^2}{n^2+1}\) converge to \(1\). Finally \(\mathbf 1_{[n,n+1]}\) is a bump walking to infinity: it converges to \(0\) everywhere with integral \(1\) throughout, and nothing integrable lies above all of it. Mass can leave through a point (experiment 3) or through infinity (here), and the hypotheses exist to close both exits.""",
 r"""\(\lim\int f_n=\int\lim f_n\) が成り立つ場合を述べる定理が2つあります。単調収束定理：\(0\le f_1\le f_2\le\dots\) で \(f_n\to f\)（各点）なら、有限でも無限でも \(\int f_n\to\int f\) です。証明：\(\int f_n\) はある \(L\le\int f\) へ増加します。逆向きには、単関数 \(s\le f\) と \(t<1\) をとります。集合 \(E_n=\{f_n\ge ts\}\) は全空間へ増加するので、測度の連続性により \(\int f_n\ge t\int_{E_n}s\to t\int s\) となり、\(t\to1\) とし \(s\) について上限をとると \(L\ge\int f\) が得られます。

試す：列を選ぶと、各定理が働く様子と各仮定が破れる様子が見られます。

優収束定理：\(f_n\to f\)（各点）で、1つの可積分な \(g\) について \(|f_n|\le g\) なら、\(\int|f_n-f|\to0\) かつ \(\int f_n\to\int f\) です。証明：負でない関数 \(2g-|f_n-f|\) に、単調収束定理から導かれるファトゥの補題 \(\int\liminf h_n\le\liminf\int h_n\)（\(h_n\ge0\)）を適用します。

\(\min(n,x^{-1/2})\) は有界でない関数へ増加しますが、積分 \(2-\frac1n\) はそれでも \(2\) に収束します。\(\mathbf 1_{[n,\infty)}\) は \(0\) へ減少しますが、どの積分も無限大です。定理の減少版には \(\int f_1<\infty\) が必要なのです。\(e^{-x}\cos(x/n)\) は正でも単調でもありませんが、\(e^{-x}\) がそれを支配し、積分 \(\frac{n^2}{n^2+1}\) は \(1\) に収束します。最後に \(\mathbf 1_{[n,n+1]}\) は無限遠へ歩いていく山で、いたるところで \(0\) に収束するのに積分はずっと \(1\) で、そのすべての上にある可積分な関数はありません。質量は1点を通って（実験3）、あるいは無限遠を通って（ここ）逃げることができ、仮定は両方の出口をふさぐためにあるのです。""",
 [('Monotone convergence','単調収束',r"0\le f_n\uparrow f\Rightarrow\int f_n\to\int f"),
  ('Dominated convergence','優収束',r"f_n\to f,\ |f_n|\le g\in L^1\Rightarrow\int f_n\to\int f"),
  ("Fatou's lemma",'ファトゥの補題',r"\int\liminf f_n\le\liminf\int f_n")],
 r"\(\int_0^1\min(n,x^{-1/2})\,dx=n\cdot\frac1{n^2}+\int_{1/n^2}^1x^{-1/2}\,dx=\frac1n+2-\frac2n=2-\frac1n\). For the dominated example, \(\int_0^\infty e^{-x}\cos(x/n)\,dx=\frac1{1+1/n^2}\), which is \(0.5\) at \(n=1\) and \(0.9\) at \(n=3\). For the walking bump, Fatou's lemma reads \(0\le1\), strict.",
 r"\(\int_0^1\min(n,x^{-1/2})\,dx=n\cdot\frac1{n^2}+\int_{1/n^2}^1x^{-1/2}\,dx=\frac1n+2-\frac2n=2-\frac1n\) です。優収束の例では \(\int_0^\infty e^{-x}\cos(x/n)\,dx=\frac1{1+1/n^2}\) で、\(n=1\) で \(0.5\)、\(n=3\) で \(0.9\) です。歩いていく山ではファトゥの補題は \(0\le1\) となり、真の不等号です。",
 r"Both theorems need pointwise convergence almost everywhere, not uniform convergence; conversely, uniform convergence on an infinite interval is not enough without domination, as the walking bump shows after flattening it to height \(1/n\) and width \(n\).",
 r"どちらの定理も必要なのはほとんどいたるところでの各点収束で、一様収束ではありません。逆に、無限区間上では支配がなければ一様収束でも足りません。歩いていく山を高さ \(1/n\)、幅 \(n\) に平らにした列がその例です。",
 'What do the two counterexamples in this experiment have in common?','この実験の2つの反例に共通するものは何ですか？',
 r"In both, the mass runs off to infinity: no single integrable function lies above every \(f_n\), and the integrals do not follow the pointwise limit.",r"どちらでも質量が無限遠へ逃げています。すべての \(f_n\) の上にある1つの可積分関数がなく、積分が各点極限についていきません。",
 [['seq','Sequence','列',0,3,1,0,[['MCT holds','単調収束が成立'],['MCT fails','単調収束が不成立'],['DCT holds','優収束が成立'],['DCT fails','優収束が不成立']]],p('n',r'Index \(n\)',r'添字 \(n\)',1,40,1,4)]),
L('mt-fubini','6. Fubini and Tonelli: slicing a surface two ways','6. フビニとトネリ：曲面を2方向に切る',
 r"""A double integral can be computed by slicing: fix \(y\), integrate \(f(x,y)\) over \(x\) to get the area of one slice, then integrate the slice areas over \(y\). Slicing the other way gives the other iterated integral.

Try: Drag the gold handles to move the two curtains and watch each slice area appear as a point on the matching curve.

Tonelli's theorem says that for a nonnegative measurable \(f\) on a product of \(\sigma\)-finite measure spaces both iterated integrals equal the double integral, finite or infinite. Fubini's theorem says the same for a function of either sign, provided \(\iint|f|<\infty\), and in practice one checks this condition by applying Tonelli to \(|f|\).

The first surface, \(z=xe^{-xy}\) on \((0,1]^2\), is positive. Its slices at fixed \(y\) have area \(\frac{1-e^{-y}(1+y)}{y^2}\) and its slices at fixed \(x\) have area \(1-e^{-x}\); the second is easy, the first is not, and both integrate to the volume \(1/e\). Choosing the order that makes the inner integral easy is the everyday use of Tonelli.

The second surface is the classic warning, \(f=\frac{x^2-y^2}{(x^2+y^2)^2}\) on \((0,1]^2\). Each slice is an honest integral: \(\int_0^1f\,dx=-\frac1{1+y^2}\) and \(\int_0^1f\,dy=\frac1{1+x^2}\). But the iterated integrals are \(-\frac\pi4\) and \(\frac\pi4\). The function is antisymmetric, \(f(x,y)=-f(y,x)\), and the positive mass near the \(x\)-axis and the negative mass near the \(y\)-axis are each infinite: in polar coordinates \(|f|=|\cos2\theta|/r^2\), and \(\iint|f|\,dA\) contains \(\int_0dr/r=\infty\). Which infinity wins depends on the order of slicing.""",
 r"""2重積分は切って計算できます。\(y\) を固定して \(f(x,y)\) を \(x\) について積分すると切り口1枚の面積が得られ、次に切り口の面積を \(y\) について積分します。逆向きに切るともう一方の累次積分になります。

試す：金色のハンドルをドラッグして2枚の幕を動かすと、各切り口の面積が対応する曲線上の点として現れます。

トネリの定理は、\(\sigma\) 有限な測度空間の積の上の負でない可測関数 \(f\) では、有限でも無限でも、どちらの累次積分も2重積分に等しいことを述べます。フビニの定理は、\(\iint|f|<\infty\) なら符号を変える関数でも同じことが成り立つと述べます。実際には、\(|f|\) にトネリの定理を適用してこの条件を確かめます。

1つ目の曲面 \(z=xe^{-xy}\)（\((0,1]^2\) 上）は正です。\(y\) を固定した切り口の面積は \(\frac{1-e^{-y}(1+y)}{y^2}\)、\(x\) を固定した切り口の面積は \(1-e^{-x}\) で、後者は簡単ですが前者はそうではなく、どちらも積分すると体積 \(1/e\) になります。内側の積分が簡単になる順序を選ぶことが、トネリの定理の日常的な使い方です。

2つ目の曲面は古典的な警告の例 \(f=\frac{x^2-y^2}{(x^2+y^2)^2}\)（\((0,1]^2\) 上）です。どの切り口も正真正銘の積分で、\(\int_0^1f\,dx=-\frac1{1+y^2}\)、\(\int_0^1f\,dy=\frac1{1+x^2}\) です。ところが累次積分は \(-\frac\pi4\) と \(\frac\pi4\) になります。関数は反対称 \(f(x,y)=-f(y,x)\) で、\(x\) 軸近くの正の質量と \(y\) 軸近くの負の質量はどちらも無限大です。極座標では \(|f|=|\cos2\theta|/r^2\) で、\(\iint|f|\,dA\) は \(\int_0dr/r=\infty\) を含みます。どちらの無限大が勝つかは切る順序で決まるのです。""",
 [('Either order','どちらの順序でも',r"\begin{aligned}\int_0^1\!\!\Big(\int_0^1f\,dx\Big)dy&=\iint f\,dA\\&=\int_0^1\!\!\Big(\int_0^1f\,dy\Big)dx\\&\text{if }f\ge0\text{ or }\iint|f|<\infty\end{aligned}"),
  ('Counterexample','反例',r"\frac{x^2-y^2}{(x^2+y^2)^2}:\ -\frac\pi4\ne\frac\pi4")],
 r"For \(xe^{-xy}\), integrating in \(y\) first: \(\int_0^1(1-e^{-x})\,dx=1-(1-e^{-1})=e^{-1}\approx0.3679\). For the counterexample, \(\int_0^1-\frac{dy}{1+y^2}=-\arctan1=-\frac\pi4\) but \(\int_0^1\frac{dx}{1+x^2}=\frac\pi4\); the iterated integrals differ by \(\frac\pi2\approx1.571\).",
 r"\(xe^{-xy}\) では、先に \(y\) で積分すると \(\int_0^1(1-e^{-x})\,dx=1-(1-e^{-1})=e^{-1}\approx0.3679\) です。反例では \(\int_0^1-\frac{dy}{1+y^2}=-\arctan1=-\frac\pi4\) ですが、\(\int_0^1\frac{dx}{1+x^2}=\frac\pi4\) で、2つの累次積分は \(\frac\pi2\approx1.571\) だけ異なります。",
 r"The counterexample is unbounded near the origin; the 3D surface is clipped at \(z=\pm3\) and starts at \(0.02\) for display. Fubini also needs measurability on the product and \(\sigma\)-finite factors.",
 r"反例は原点の近くで有界ではありません。3Dの曲面は表示のため \(z=\pm3\) で切り、\(0.02\) から描いています。フビニの定理には、積の上での可測性と、\(\sigma\) 有限な因子も必要です。",
 'When may the order of integration be swapped?','積分の順序を入れ替えてよいのはどんなときですか？',
 r"When \(f\ge0\) (Tonelli), or when \(\iint|f|<\infty\) (Fubini). Otherwise the iterated integrals can differ, as \(-\frac\pi4\) and \(\frac\pi4\) do here.",r"\(f\ge0\) のとき（トネリ）、または \(\iint|f|<\infty\) のとき（フビニ）です。そうでなければ、ここでの \(-\frac\pi4\) と \(\frac\pi4\) のように累次積分が異なることがあります。",
 [['fn','Function','関数',0,1,1,0,[[r'\(xe^{-xy}\)',r'\(xe^{-xy}\)'],['Counterexample','反例']]],p('x0',r'Slice at \(x\)',r'切り口の位置 \(x\)',.02,1,.01,.5),p('y0',r'Slice at \(y\)',r'切り口の位置 \(y\)',.02,1,.01,.5)])])

add_expansion('markov-chains','Markov chains: transition, stationarity, and absorption','マルコフ連鎖：遷移・定常性・吸収',r"""A Markov chain is a random process whose next state depends only on the present one: \(P(X_{n+1}=j\mid X_n=i,\ X_{n-1},\dots)=P_{ij}\). All of its behavior is coded in the transition matrix \(P\), whose rows are probability distributions, and a distribution over states evolves by the matrix product \(\mu_{n+1}=\mu_nP\).

The questions are about the long run. Which states communicate, and which are left for good? Does the chain return to where it started, and how often? Is there a stationary distribution \(\pi=\pi P\), is it unique, and how fast does \(\mu_n\) approach it?

For a finite chain that is irreducible and aperiodic the answers are clean: \(\pi\) exists and is unique, \(\mu_n\to\pi\) from every start at a geometric rate set by the second eigenvalue, and the fraction of time spent in each state converges to \(\pi\) (the ergodic theorem).

Absorbing states turn the same algebra into first-step equations for ruin probabilities and expected durations, and on infinite state spaces recurrence becomes a question of dimension, as Pólya's theorem on random walks shows.

The experiments iterate a two-state chain, classify the states of larger chains, watch a gambler's fortune, walk the integer lattice in one, two and three dimensions, and compute PageRank.""",r"""マルコフ連鎖とは、次の状態が現在の状態だけで決まる確率過程のことで、\(P(X_{n+1}=j\mid X_n=i,\ X_{n-1},\dots)=P_{ij}\) と表されます。その振る舞いはすべて遷移行列 \(P\) に書き込まれており、\(P\) の各行は確率分布です。状態の上の分布は行列の積 \(\mu_{n+1}=\mu_nP\) によって変化します。

問うべきは長期的な振る舞いです。どの状態どうしが行き来でき、どの状態は永久に去られるのか。連鎖は出発点に戻るのか、戻るならどれほど頻繁か。定常分布 \(\pi=\pi P\) は存在してただ1つか、\(\mu_n\) はどれほど速くそれに近づくか。

既約かつ非周期的な有限の連鎖では答えは明快で、\(\pi\) はただ1つ存在し、\(\mu_n\) はどこから出発しても第2固有値で決まる等比的な速さで \(\pi\) に収束し、各状態で過ごす時間の割合は \(\pi\) に収束します（エルゴード定理）。

吸収状態があると、同じ代数が破産確率や期待継続時間についての第1ステップ方程式になります。状態空間が無限のときには、ランダムウォークについてのポーヤの定理が示すように、再帰性は次元の問題になります。

ここでの実験では、2状態の連鎖を反復し、大きな連鎖の状態を分類し、ギャンブラーの資産を追い、1・2・3次元の整数格子の上を歩き、ページランクを計算します。""",'applications','Probability, conditional probability and matrix multiplication; eigenvalues of small matrices','確率と条件付き確率、行列の積、小さな行列の固有値','MIT OpenCourseWare · Stochastic Processes','https://ocw.mit.edu/courses/18-445-introduction-to-stochastic-processes-spring-2015/',[
L('transition','1. Transition dynamics','1. 遷移ダイナミクス',
 r"""The simplest chain has two states, \(A\) and \(B\). From \(A\) it moves to \(B\) with probability \(p\), from \(B\) to \(A\) with probability \(q\), and otherwise it stays. The transition matrix collects these numbers row by row, \(P=\begin{bmatrix}1-p&p\\q&1-q\end{bmatrix}\), and each row sums to \(1\) because the chain must be somewhere at the next step.

Try: Change \(p\) and \(q\) until \(1-p-q\) is negative, and watch the mass overshoot before it settles.

If the probabilities of being in \(A\) and \(B\) at step \(n\) form the row vector \(\pi_n\), then by the law of total probability \(\pi_{n+1}=\pi_nP\): the mass in \(A\) tomorrow is the mass that stays in \(A\), \(\pi_n(A)(1-p)\), plus the mass that arrives from \(B\), \(\pi_n(B)\,q\). After \(n\) steps \(\pi_n=\pi_0P^n\), and the entry \((P^n)_{ij}\) is the probability of going from \(i\) to \(j\) in \(n\) steps, a sum over all paths, which is exactly what matrix multiplication computes.

The eigenvalues of \(P\) are \(1\), always, since the rows sum to \(1\), and \(\lambda_2=1-p-q\), from the trace. Writing \(\pi_n(A)=\pi(A)+(\pi_0(A)-\pi(A))\lambda_2^n\) shows the whole story: the distance to equilibrium is multiplied by \(\lambda_2\) at every step. When \(\lambda_2<0\) the mass overshoots and oscillates as it settles; when \(\lambda_2=0\) the chain forgets its start in one step; and when \(p=q=0\) nothing moves at all. The diagram shows the current mass as circle area and the transition probabilities as arrow widths.""",
 r"""最も簡単な連鎖は2つの状態 \(A\) と \(B\) をもちます。\(A\) からは確率 \(p\) で \(B\) へ、\(B\) からは確率 \(q\) で \(A\) へ移り、それ以外はとどまります。遷移行列はこれらの数を行ごとにまとめた \(P=\begin{bmatrix}1-p&p\\q&1-q\end{bmatrix}\) で、次のステップで連鎖はどこかにいなければならないので、各行の和は \(1\) です。

試す：\(1-p-q\) が負になるまで \(p\) と \(q\) を変え、確率が行き過ぎてから落ち着く様子を見てください。

ステップ \(n\) で \(A\) と \(B\) にいる確率を行ベクトル \(\pi_n\) とすると、全確率の法則により \(\pi_{n+1}=\pi_nP\) です。明日 \(A\) にある確率は、\(A\) にとどまる分 \(\pi_n(A)(1-p)\) と \(B\) から来る分 \(\pi_n(B)\,q\) の和です。\(n\) ステップ後には \(\pi_n=\pi_0P^n\) で、成分 \((P^n)_{ij}\) は \(n\) ステップで \(i\) から \(j\) へ行く確率、つまりすべての経路についての和であり、行列の積はまさにそれを計算します。

\(P\) の固有値は、行の和が \(1\) なので常に \(1\) と、跡から \(\lambda_2=1-p-q\) です。\(\pi_n(A)=\pi(A)+(\pi_0(A)-\pi(A))\lambda_2^n\) と書くとすべてがわかります。平衡までの距離は毎ステップ \(\lambda_2\) 倍になるのです。\(\lambda_2<0\) なら確率は行き過ぎて振動しながら落ち着き、\(\lambda_2=0\) なら連鎖は1ステップで初期状態を忘れ、\(p=q=0\) なら何も動きません。図では現在の確率を円の面積で、遷移確率を矢印の太さで示しています。""",
 [('One step','一ステップ',r"\pi_{n+1}=\pi_nP"),
  ('Transition matrix','遷移行列',r"P=\begin{bmatrix}1-p&p\\q&1-q\end{bmatrix}"),
  ('After many steps','多くのステップの後',r"\begin{aligned}\pi_n(A)={}&\pi(A)\\&{}+\bigl(\pi_0(A)-\pi(A)\bigr)(1-p-q)^n\end{aligned}")],
 r"With \(p=0.2\), \(q=0.4\) and \(\pi_0=(\tfrac12,\tfrac12)\): \(\pi_1(A)=0.5\cdot0.8+0.5\cdot0.4=0.6\). The stationary share is \(\pi(A)=q/(p+q)=2/3\), and \(\lambda_2=0.4\), so \(\pi_8(A)=\tfrac23+(\tfrac12-\tfrac23)\,0.4^8\approx0.66656\): after eight steps the start is forgotten to four decimal places.",
 r"\(p=0.2\)、\(q=0.4\)、\(\pi_0=(\tfrac12,\tfrac12)\) とすると、\(\pi_1(A)=0.5\cdot0.8+0.5\cdot0.4=0.6\) です。定常な割合は \(\pi(A)=q/(p+q)=2/3\)、\(\lambda_2=0.4\) なので、\(\pi_8(A)=\tfrac23+(\tfrac12-\tfrac23)\,0.4^8\approx0.66656\) です。8ステップ後には、初期状態は小数第4位まで忘れられています。",
 r"A transition matrix is a modeling assumption: the Markov property says the past matters only through the present state, which real data may violate. Rows of \(P\) are distributions, so it is \(\pi_nP\), a row vector times \(P\), not \(P\pi_n\).",
 r"遷移行列はモデルの仮定です。マルコフ性は過去が現在の状態を通してしか影響しないと言っていますが、実際のデータはそれを満たさないことがあります。\(P\) の各行が分布なので、計算するのは行ベクトルに右から \(P\) を掛けた \(\pi_nP\) で、\(P\pi_n\) ではありません。",
 'What does one matrix multiplication represent?','行列の1回の積は何を表しますか？',
 r"One time step: \(\pi_{n+1}=\pi_nP\) adds up, for each state, the probability arriving from every state.",r"1ステップの時間経過です。\(\pi_{n+1}=\pi_nP\) は各状態について、あらゆる状態から流れ込む確率を足し合わせます。",
 [p('p',r'Transition \(A\to B\), \(p\)',r'遷移 \(A\to B\)、\(p\)',0,.9,.05,.2),p('q',r'Transition \(B\to A\), \(q\)',r'遷移 \(B\to A\)、\(q\)',0,.9,.05,.4),p('steps',r'Steps \(n\)',r'ステップ数 \(n\)',0,30,1,8)]),
L('stationary','2. Stationary distribution and convergence','2. 定常分布と収束',
 r"""A distribution \(\pi\) is stationary when one step leaves it unchanged, \(\pi P=\pi\): it is a left eigenvector of \(P\) for the eigenvalue \(1\), normalized to sum to \(1\). For the two-state chain the balance of flow between \(A\) and \(B\), \(\pi(A)\,p=\pi(B)\,q\), gives \(\pi=\big(\tfrac{q}{p+q},\tfrac{p}{p+q}\big)\): the chain spends more time in the state that is harder to leave.

Try: Change \(p\) and \(q\) and watch the three starting distributions close in on the same value.

Stationarity does not mean the chain stops moving. Individual trajectories keep jumping; it is the distribution over many copies, or over a long time, that is fixed. The figure starts three distributions, all mass in \(A\), all in \(B\), and half and half, and plots \(P(X_n=A)\). All three converge to \(\pi(A)\), and they do so inside the shaded envelope \(\pi(A)\pm|\lambda_2|^n\max(\pi(A),\pi(B))\), so the convergence is geometric with ratio \(|1-p-q|\). The time for the gap to halve, \(\ln2/|\ln\lambda_2|\), is independent of the start.

For a general finite chain the same picture holds under two conditions: irreducibility, every state reachable from every other, which makes \(\pi\) unique, and aperiodicity, which rules out the chain cycling through groups of states forever. Together they give the convergence theorem, \(\mu P^n\to\pi\) for every initial \(\mu\), with the rate set by the largest eigenvalue modulus below \(1\). Both conditions are explored in the classification experiment below.""",
 r"""1ステップ進めても変わらない分布 \(\pi\)、つまり \(\pi P=\pi\) を満たす分布を定常分布といいます。これは固有値 \(1\) に対する \(P\) の左固有ベクトルで、和が \(1\) になるように正規化したものです。2状態の連鎖では、\(A\) と \(B\) の間の流れのつり合い \(\pi(A)\,p=\pi(B)\,q\) から \(\pi=\big(\tfrac{q}{p+q},\tfrac{p}{p+q}\big)\) が得られます。連鎖は離れにくい状態に長くいるのです。

試す：\(p\) と \(q\) を変え、三つの初期分布が同じ値に近づく様子を見てください。

定常であることは、連鎖が動きを止めるという意味ではありません。個々の軌道は跳び続け、固定されるのは多数のコピーの上の分布、あるいは長い時間の上の分布です。図では、すべて \(A\)、すべて \(B\)、半々という3つの分布から出発して \(P(X_n=A)\) を描きます。3つとも \(\pi(A)\) に収束し、しかも網掛けの包絡線 \(\pi(A)\pm|\lambda_2|^n\max(\pi(A),\pi(B))\) の内側で収束するので、比 \(|1-p-q|\) の等比的な収束です。差が半分になる時間 \(\ln2/|\ln\lambda_2|\) は出発点によりません。

一般の有限の連鎖でも、2つの条件のもとで同じ描像が成り立ちます。すべての状態から他のすべての状態へ到達できるという既約性は \(\pi\) をただ1つにし、非周期性は連鎖が状態の組を永遠にめぐり続けることを排除します。2つがそろうと収束定理、つまりどの初期分布 \(\mu\) についても \(\mu P^n\to\pi\) が得られ、速さは \(1\) 未満の固有値の絶対値の最大値で決まります。2つの条件は下の分類の実験で調べます。""",
 [('Stationarity','定常性',r"\pi P=\pi"),
  ('Two states','2状態の場合',r"\pi=\Big(\frac{q}{p+q},\frac{p}{p+q}\Big)"),
  ('Rate of convergence','収束の速さ',r"|P(X_n=A)-\pi(A)|\le|1-p-q|^n")],
 r"For \(p=0.1\), \(q=0.2\): \(\pi=(2/3,1/3)\) and \(\lambda_2=0.7\). Starting in \(B\), \(P(X_{10}=A)=\tfrac23(1-0.7^{10})\approx0.6478\), still \(0.019\) short of \(2/3\). The half-life is \(\ln2/\ln(1/0.7)\approx1.94\) steps, so each further two steps roughly halve the remaining gap.",
 r"\(p=0.1\)、\(q=0.2\) では \(\pi=(2/3,1/3)\)、\(\lambda_2=0.7\) です。\(B\) から出発すると \(P(X_{10}=A)=\tfrac23(1-0.7^{10})\approx0.6478\) で、まだ \(2/3\) に \(0.019\) 届きません。半減期は \(\ln2/\ln(1/0.7)\approx1.94\) ステップなので、さらに2ステップ進むごとに残りの差はおよそ半分になります。",
 r"Reducibility or periodicity can prevent convergence from every initial distribution: with \(p=q=1\) the chain alternates forever and \(P^n\) has no limit, although \((\tfrac12,\tfrac12)\) is still stationary.",
 r"可約性や周期性があると、すべての初期分布からの収束が妨げられます。\(p=q=1\) では連鎖は永遠に交互に移り、\((\tfrac12,\tfrac12)\) は定常であるにもかかわらず \(P^n\) は極限をもちません。",
 'What does stationarity mean here?','ここで定常とは何を意味しますか？',
 r"Applying \(P\) leaves the distribution unchanged: the flow \(\pi(A)p\) out of \(A\) equals the flow \(\pi(B)q\) into it.",r"\(P\) を適用しても分布が変わらないことです。\(A\) から出る流れ \(\pi(A)p\) と \(A\) に入る流れ \(\pi(B)q\) が等しくなっています。",
 [p('p',r'\(A\to B\), \(p\)',r'\(A\to B\)、\(p\)',.05,.95,.05,.1),p('q',r'\(B\to A\), \(q\)',r'\(B\to A\)、\(q\)',.05,.95,.05,.2),p('steps',r'Iterations \(n\)',r'反復回数 \(n\)',0,30,1,10)]),
L('absorbing',"3. Gambler's ruin",'3. ギャンブラーの破産',
 r"""A gambler with fortune \(i\) bets one unit at a time, winning with probability \(\alpha\) and losing with probability \(1-\alpha\), and stops on reaching the goal \(N\) or on going broke at \(0\). The fortune is a Markov chain on \(\{0,1,\dots,N\}\) whose two ends are absorbing: once there, it stays. Let \(h_i\) be the probability of reaching \(N\) before \(0\) from \(i\).

Try: Change \(\alpha\), the start and the goal, replay 24 sample games, and compare the share won with \(h_i\); drag the gold point to change the start.

Conditioning on the first bet gives the first-step equation \(h_i=\alpha h_{i+1}+(1-\alpha)h_{i-1}\) with boundary values \(h_0=0\), \(h_N=1\), a linear recurrence whose characteristic roots are \(1\) and \(r=(1-\alpha)/\alpha\). Hence \(h_i=(1-r^i)/(1-r^N)\) when \(\alpha\neq\tfrac12\), and \(h_i=i/N\) for a fair game, where the fortune is a martingale and the expected final fortune \(Nh_i\) must equal the initial one.

The same method gives the expected duration: \(E_i=1+\alpha E_{i+1}+(1-\alpha)E_{i-1}\), \(E_0=E_N=0\), solved by \(E_i=i(N-i)\) for a fair game and by \((i-Nh_i)/(1-2\alpha)\) otherwise. Even a small bias is decisive over long games: with \(r>1\) the chance of success decays geometrically in the distance to the goal. Absorbing chains are the general setting: with transient states \(T\), \(Q=P|_T\), the fundamental matrix \((I-Q)^{-1}\) counts expected visits, and absorption probabilities are \((I-Q)^{-1}R\).""",
 r"""資産 \(i\) をもつギャンブラーが1単位ずつ賭け、確率 \(\alpha\) で勝ち、確率 \(1-\alpha\) で負けて、目標 \(N\) に達するか \(0\) で破産したらやめます。資産は \(\{0,1,\dots,N\}\) 上のマルコフ連鎖で、両端は吸収的です。一度そこに入るととどまります。\(i\) から出発して \(0\) より先に \(N\) に達する確率を \(h_i\) とします。

試す：\(\alpha\)、出発点、目標を変え、24回の試行を再生し、勝った割合を \(h_i\) と比べてください。金色の点をドラッグすると出発点が変わります。

最初の賭けで条件づけると、第1ステップ方程式 \(h_i=\alpha h_{i+1}+(1-\alpha)h_{i-1}\) と境界値 \(h_0=0\)、\(h_N=1\) が得られます。特性根が \(1\) と \(r=(1-\alpha)/\alpha\) の線形漸化式です。したがって \(\alpha\neq\tfrac12\) なら \(h_i=(1-r^i)/(1-r^N)\)、公平な賭けなら \(h_i=i/N\) です。公平な場合、資産はマルチンゲールで、最終資産の期待値 \(Nh_i\) は初期資産に等しくなければなりません。

同じ方法で期待継続時間も求まります。\(E_i=1+\alpha E_{i+1}+(1-\alpha)E_{i-1}\)、\(E_0=E_N=0\) の解は、公平なら \(E_i=i(N-i)\)、そうでなければ \((i-Nh_i)/(1-2\alpha)\) です。長い勝負ではわずかな偏りが決定的で、\(r>1\) なら成功の確率は目標までの距離について等比的に減ります。一般的な枠組みは吸収的連鎖です。一時的な状態の集合を \(T\)、\(Q=P|_T\) とすると、基本行列 \((I-Q)^{-1}\) が訪問回数の期待値を数え、吸収確率は \((I-Q)^{-1}R\) です。""",
 [('First-step equation','第1ステップ方程式',r"\begin{aligned}&h_i=\alpha\,h_{i+1}+(1-\alpha)\,h_{i-1}\\&h_0=0,\ h_N=1\end{aligned}"),
  ('Chance of reaching the goal','目標に達する確率',r"\begin{aligned}&h_i=\frac{1-r^i}{1-r^N},\ r=\frac{1-\alpha}{\alpha}\\&\bigl(h_i=\tfrac iN\ \text{if}\ \alpha=\tfrac12\bigr)\end{aligned}")],
 r"In a fair game with \(i=4\), \(N=8\): \(h_4=\tfrac12\) and the expected duration is \(4\cdot4=16\) bets. At roulette, \(\alpha=18/38\), so \(r=10/9\): from \(i=4\) to \(N=8\), \(h_4=(1-(10/9)^4)/(1-(10/9)^8)\approx0.396\), and from \(i=40\) to \(N=80\) it falls to about \(0.015\).",
 r"\(i=4\)、\(N=8\) の公平な賭けでは \(h_4=\tfrac12\) で、期待継続時間は \(4\cdot4=16\) 回です。ルーレットでは \(\alpha=18/38\)、つまり \(r=10/9\) で、\(i=4\) から \(N=8\) では \(h_4=(1-(10/9)^4)/(1-(10/9)^8)\approx0.396\)、\(i=40\) から \(N=80\) では約 \(0.015\) まで下がります。",
 r"The model assumes independent bets of fixed size and probability. With no upper goal (\(N\to\infty\)) a fair gambler is ruined with probability \(1\), even though the expected fortune stays constant.",
 r"このモデルは、大きさと確率が一定の独立な賭けを仮定しています。上の目標がない（\(N\to\infty\)）と、資産の期待値は一定のままなのに、公平なギャンブラーは確率 \(1\) で破産します。",
 'What happens when the game is fair?','賭けが公平ならどうなりますか？',
 r"The probability of reaching \(N\) first is \(i/N\), linear in the starting fortune, and the expected duration is \(i(N-i)\).",r"先に \(N\) に達する確率は \(i/N\) で初期資産について線形になり、期待継続時間は \(i(N-i)\) です。",
 [p('alpha',r'Win probability \(\alpha\)',r'勝率 \(\alpha\)',.1,.9,.05,.5),p('fortune',r'Initial fortune \(i\)',r'初期資産 \(i\)',1,9,1,4),p('goal',r'Goal \(N\)',r'目標 \(N\)',4,12,1,8)]),
L('mc-classes','4. Classifying states: classes, periods and recurrence','4. 状態の分類：類・周期・再帰性',
 r"""Before asking where a chain goes in the long run, sort its states. State \(j\) is accessible from \(i\), written \(i\to j\), if \((P^n)_{ij}>0\) for some \(n\ge0\), and \(i\) and \(j\) communicate if each is accessible from the other. Communication is an equivalence relation, so the states split into communicating classes, and the chain is irreducible when there is only one. A class is closed if no transition leaves it.

Try: Move the bridge probability \(\varepsilon\) to watch classes merge and periods break.

A state is recurrent if the chain, started there, returns with probability \(1\), and transient otherwise; equivalently it is recurrent exactly when the expected number of returns \(\sum_n(P^n)_{ii}\) is infinite. Recurrence and transience are class properties, and for a finite chain the rule is simple: closed classes are recurrent and the others are transient, because a chain that can leave a finite class without coming back eventually does so.

The period of a state is \(d(i)=\gcd\{n\ge1:(P^n)_{ii}>0\}\), also a class property; a class of period \(d\) splits into \(d\) groups that the chain visits in cyclic order, so \(P^n\) cannot converge, and a single self-loop makes the period \(1\). Here the period is computed from a breadth-first labeling of each class: \(d\) is the gcd of \(\ell(u)+1-\ell(v)\) over the edges \(u\to v\) inside it.

The heat map shows \(P(X_n=j)\): mass drains out of transient classes for good, settles in aperiodic closed classes and keeps cycling in periodic ones.""",
 r"""連鎖が長期的にどこへ行くかを問う前に、状態を分類します。ある \(n\ge0\) で \((P^n)_{ij}>0\) となるとき、状態 \(j\) は \(i\) から到達可能であるといい \(i\to j\) と書きます。互いに到達可能なとき \(i\) と \(j\) は互いに行き来できるといいます。これは同値関係なので、状態は互いに行き来できる類に分かれ、類が1つだけのとき連鎖は既約です。類から出ていく遷移がないとき、その類は閉じているといいます。

試す：橋渡しの確率 \(\varepsilon\) を動かして、類がつながり周期が壊れる様子を見てください。

ある状態から出発した連鎖が確率 \(1\) でそこへ戻るとき、その状態は再帰的、そうでなければ一時的です。同値な言い方をすると、戻る回数の期待値 \(\sum_n(P^n)_{ii}\) が無限大のときちょうど再帰的です。再帰性と一時性は類の性質で、有限の連鎖では規則は簡単です。閉じた類は再帰的で、それ以外は一時的です。有限の類から戻らずに出ていける連鎖は、いずれ出ていくからです。

状態の周期は \(d(i)=\gcd\{n\ge1:(P^n)_{ii}>0\}\) で、これも類の性質です。周期 \(d\) の類は \(d\) 個の組に分かれ、連鎖はそれを順にめぐるので \(P^n\) は収束できません。自己ループが1つあれば周期は \(1\) になります。ここでは各類の幅優先のラベル付けから周期を計算しています。\(d\) は類の中の辺 \(u\to v\) についての \(\ell(u)+1-\ell(v)\) の最大公約数です。

ヒートマップは \(P(X_n=j)\) を示します。確率は一時的な類から永久に流れ出て、非周期的な閉じた類では落ち着き、周期的な類ではめぐり続けます。""",
 [('Communicating states','行き来できる状態',r"i\leftrightarrow j\iff (P^m)_{ij}>0,\ (P^n)_{ji}>0"),
  ('Period','周期',r"d(i)=\gcd\{n\ge1:(P^n)_{ii}>0\}"),
  ('Recurrence','再帰性',r"i\ \text{recurrent}\iff\sum_{n}(P^n)_{ii}=\infty")],
 r"In the first chain with \(\varepsilon=0\) the classes are \(\{1,2\}\), \(\{3,4\}\) and \(\{5,6\}\). The first is transient, since \(1\to3\) and nothing returns; \(\{3,4\}\) is closed with a self-loop at \(4\), period \(1\); \(\{5,6\}\) is closed with \(5\to6\to5\) only, period \(2\). From state \(1\), \(P(X_n=5)\) and \(P(X_n=6)\) swap back and forth forever. With \(\varepsilon>0\), \(5\to1\) joins \(\{1,2,5,6\}\) into one class, which leaks into \(\{3,4\}\) and so is transient: all the mass ends in \(\{3,4\}\).",
 r"最初の連鎖で \(\varepsilon=0\) のとき、類は \(\{1,2\}\)、\(\{3,4\}\)、\(\{5,6\}\) です。最初の類は \(1\to3\) があり戻ってこないので一時的です。\(\{3,4\}\) は \(4\) に自己ループがある閉じた類で周期 \(1\)、\(\{5,6\}\) は \(5\to6\to5\) だけの閉じた類で周期 \(2\) です。状態 \(1\) から出発すると、\(P(X_n=5)\) と \(P(X_n=6)\) は永遠に入れ替わり続けます。\(\varepsilon>0\) にすると \(5\to1\) によって \(\{1,2,5,6\}\) が1つの類になり、それは \(\{3,4\}\) へ漏れ出すので一時的です。確率はすべて \(\{3,4\}\) に行き着きます。",
 r"For infinite state spaces a closed class need not be recurrent: the simple random walk on \(\mathbb Z^3\) is irreducible and transient (next experiment). Recurrent states in an infinite chain may also be null recurrent, returning surely but with infinite mean return time.",
 r"状態空間が無限なら、閉じた類が再帰的とは限りません。\(\mathbb Z^3\) 上の単純ランダムウォークは既約で一時的です（次の実験）。無限の連鎖の再帰的な状態は零再帰的であることもあり、確実に戻ってきますが、戻るまでの時間の平均は無限大です。",
 'Why is every closed class of a finite chain recurrent?','有限の連鎖の閉じた類がすべて再帰的なのはなぜですか？',
 r"The chain can never leave it, and finitely many states cannot all be visited only finitely often in infinite time, so some state, and hence the whole class, is visited infinitely often.",r"連鎖はそこから出られず、無限の時間の中で有限個の状態がどれも有限回しか訪れられないことはありえないので、ある状態、したがって類全体が無限回訪れられるからです。",
 [['chain','Chain','連鎖',0,3,1,0,[['Transient and closed classes','一時的な類と閉じた類'],['A cycle of six','6つの状態の閉路'],['Absorbing ends','吸収的な両端'],['A 3-cycle fed by transients','一時的な状態が流れ込む3周期']]],p('eps',r'Bridge probability \(\varepsilon\)',r'橋渡しの確率 \(\varepsilon\)',0,.5,.05,0),p('start',r'Starting state \(X_0\)',r'出発する状態 \(X_0\)',1,6,1,1)]),
L('mc-polya',"5. Pólya's theorem: random walks in one, two and three dimensions",'5. ポーヤの定理：1・2・3次元のランダムウォーク',
 r"""The simple random walk on \(\mathbb Z^d\) moves at each step to one of the \(2d\) neighboring lattice points, each with probability \(1/(2d)\). It is an irreducible Markov chain on an infinite state space, and George Pólya asked in 1921 whether it surely returns to the origin. The answer depends on the dimension: it does in one and two dimensions and does not in three or more.

Try: Drag the orange site to see when the walk first reaches it.

The proof counts returns. If \(F\) is the probability of ever returning, the number of visits to the origin, counting time \(0\), is geometric with mean \(G=1/(1-F)\), and \(G=\sum_n P(S_n=0)\). So the walk is recurrent exactly when this series diverges. A return is possible only at even times, and \(P(S_{2k}=0)\) can be counted exactly: \(\binom{2k}{k}4^{-k}\) on the line, its square on the plane (rotate the lattice by \(45^\circ\) and the two coordinates become independent walks), and a double sum over the numbers of steps in each direction in space.

Stirling's formula gives \(P(S_{2k}=0)\sim2\,(d/4\pi k)^{d/2}\): of order \(k^{-1/2}\), \(k^{-1}\) and \(k^{-3/2}\). The first two series diverge, like \(\sqrt n\) and \(\ln n\), and the third converges, to \(G_3=1.516386\ldots\) (Watson's integral), so a walk in space returns with probability only \(1-1/G_3\approx0.3405\). Shizuo Kakutani's summary: a drunk man will find his way home, but a drunk bird may get lost forever.

The 3D view draws one walk; in one and two dimensions time runs upward, so returns are where the path touches the dark vertical line.""",
 r"""\(\mathbb Z^d\) 上の単純ランダムウォークは、各ステップで \(2d\) 個の隣の格子点のどれかへ、それぞれ確率 \(1/(2d)\) で移ります。これは無限の状態空間上の既約なマルコフ連鎖で、1921年にジョージ・ポーヤはそれが確実に原点へ戻るかを問いました。答えは次元によります。1次元と2次元では戻り、3次元以上では戻るとは限りません。

試す：橙色の格子点をドラッグすると、歩行がいつ初めてそこに達するかがわかります。

証明は帰還を数えます。いつか戻る確率を \(F\) とすると、時刻 \(0\) を含めた原点への訪問回数は平均 \(G=1/(1-F)\) の幾何分布に従い、\(G=\sum_n P(S_n=0)\) です。したがって歩行が再帰的であるのは、この級数が発散するときちょうどです。戻れるのは偶数時刻だけで、\(P(S_{2k}=0)\) は正確に数えられます。直線上では \(\binom{2k}{k}4^{-k}\)、平面上ではその2乗（格子を \(45^\circ\) 回すと2つの座標が独立な歩行になります）、空間では各方向への歩数についての2重和です。

スターリングの公式から \(P(S_{2k}=0)\sim2\,(d/4\pi k)^{d/2}\)、つまり \(k^{-1/2}\)、\(k^{-1}\)、\(k^{-3/2}\) の程度になります。はじめの2つの級数は \(\sqrt n\) と \(\ln n\) のように発散し、3つ目は \(G_3=1.516386\ldots\)（ワトソンの積分）に収束するので、空間の歩行が戻る確率は \(1-1/G_3\approx0.3405\) にすぎません。角谷静夫の要約によれば、酔っぱらいは家に帰れるが、酔った鳥は永遠に迷子になるかもしれない、ということです。

3D図は1本の歩行を描き、1次元と2次元では時間が上向きに進むので、帰還は経路が濃い縦線に触れるところです。""",
 [('Expected visits','訪問回数の期待値',r"G=\sum_{n\ge0}P(S_n=0)=\frac1{1-F}"),
  ('Exact return probability','厳密な帰還確率',r"\begin{aligned}P(S_{2k}=0)=\ &\binom{2k}{k}4^{-k}&&(d=1)\\&\Big[\binom{2k}{k}4^{-k}\Big]^2&&(d=2)\end{aligned}"),
  ('For large times','時間が大きいとき',r"P(S_{2k}=0)\sim2\Big(\frac{d}{4\pi k}\Big)^{d/2}")],
 r"On the line \(P(S_2=0)=\tfrac12\), \(P(S_4=0)=\tfrac38\), and by step \(2000\) the expected number of visits is about \(\sqrt{2\cdot2000/\pi}\approx35.7\). On the plane \(P(S_4=0)=(\tfrac38)^2=\tfrac9{64}\), and \(G(n)\) grows only by \(\ln10/\pi\approx0.73\) each time \(n\) is multiplied by \(10\). In space \(P(S_2=0)=\tfrac16\) and \(P(S_4=0)=\tfrac{90}{1296}\approx0.069\), and the whole series adds up to just \(1.516\).",
 r"直線上では \(P(S_2=0)=\tfrac12\)、\(P(S_4=0)=\tfrac38\) で、ステップ \(2000\) までの訪問回数の期待値は約 \(\sqrt{2\cdot2000/\pi}\approx35.7\) です。平面上では \(P(S_4=0)=(\tfrac38)^2=\tfrac9{64}\) で、\(n\) を \(10\) 倍するたびに \(G(n)\) は \(\ln10/\pi\approx0.73\) しか増えません。空間では \(P(S_2=0)=\tfrac16\)、\(P(S_4=0)=\tfrac{90}{1296}\approx0.069\) で、級数全体の和はわずか \(1.516\) です。",
 r"Recurrence in two dimensions is extremely slow: the expected number of returns within \(10^6\) steps is only about \(4.2\), so a finite simulation cannot tell \(d=2\) from \(d=3\) by eye. The walks drawn are one sample each, and in 1D and 2D the vertical axis is time, not a spatial direction.",
 r"2次元の再帰性は非常に遅く、\(10^6\) ステップ以内の帰還回数の期待値は約 \(4.2\) にすぎません。有限のシミュレーションを目で見るだけでは \(d=2\) と \(d=3\) を区別できません。描いている歩行はそれぞれ1つの標本で、1次元と2次元では縦軸は空間の方向ではなく時間です。",
 'Why does convergence of the series of return probabilities mean transience?','帰還確率の級数が収束することが一時性を意味するのはなぜですか？',
 r"The expected number of visits is \(\sum_nP(S_n=0)=1/(1-F)\). If it is finite, then \(F<1\): with positive probability the walk never returns.",r"訪問回数の期待値は \(\sum_nP(S_n=0)=1/(1-F)\) です。これが有限なら \(F<1\) で、正の確率で歩行は二度と戻りません。",
 [['dim','Dimension \\(d\\)','次元 \\(d\\)',1,3,1,3,[['1D','1次元'],['2D','2次元'],['3D','3次元']]],p('steps',r'Steps \(n\)',r'ステップ数 \(n\)',200,4000,100,2000),p('seed','Sample walk','歩行の標本',1,30,1,1)]),
L('mc-pagerank','6. The ergodic theorem, mixing and PageRank','6. エルゴード定理・混合・ページランク',
 r"""For an irreducible, aperiodic finite chain two limit theorems hold. The convergence theorem says \(\mu_n=\mu_0P^n\to\pi\) from every start, and the ergodic theorem says that along a single run the fraction of time spent in state \(j\) converges to \(\pi_j\) with probability \(1\), so that time averages \(\frac1n\sum_kf(X_k)\) converge to the space average \(\sum_j\pi_jf(j)\).

Try: Change the damping factor \(\alpha\) and watch how quickly the distribution settles.

How long the first takes is measured by the total variation distance \(\|\mu_n-\pi\|_{TV}=\tfrac12\sum_j|\mu_n(j)-\pi_j|\), the largest difference in probability that \(\mu_n\) and \(\pi\) assign to any event, and by the mixing time \(t_{\rm mix}(\varepsilon)\), the first \(n\) at which the distance is at most \(\varepsilon\) from every start.

PageRank, the ranking at the heart of Google's original search engine, is the stationary distribution of a random surfer. With probability \(\alpha\), the damping factor, usually \(0.85\), the surfer follows a random link on the current page; otherwise, or from a page with no links, it jumps to a page chosen uniformly. The Google matrix \(G=\alpha S+(1-\alpha)\tfrac1N\mathbf 1\mathbf 1^{\mathsf T}\) has every entry positive, so the chain is irreducible and aperiodic, and \(\pi\) is unique.

The jump also guarantees fast mixing: since \(\mu-\pi\) sums to zero the uniform part cancels, and each step contracts the distance to \(\pi\) by at least \(\alpha\), so \(|\lambda_2|\le\alpha\) and power iteration converges in a few dozen steps even for billions of pages. A page ranks high when highly ranked pages link to it.""",
 r"""既約かつ非周期的な有限の連鎖では、2つの極限定理が成り立ちます。収束定理は、どの出発点からも \(\mu_n=\mu_0P^n\to\pi\) となることを述べ、エルゴード定理は、1回の実行に沿って状態 \(j\) で過ごす時間の割合が確率 \(1\) で \(\pi_j\) に収束することを述べます。したがって時間平均 \(\frac1n\sum_kf(X_k)\) は空間平均 \(\sum_j\pi_jf(j)\) に収束します。

試す：減衰係数 \(\alpha\) を変え、分布がどれだけ速く落ち着くかを見てください。

前者にどれだけ時間がかかるかは、全変動距離 \(\|\mu_n-\pi\|_{TV}=\tfrac12\sum_j|\mu_n(j)-\pi_j|\)、つまり \(\mu_n\) と \(\pi\) がある事象に与える確率の差の最大値と、混合時間 \(t_{\rm mix}(\varepsilon)\)、つまりどの出発点からも距離が \(\varepsilon\) 以下になる最初の \(n\) で測ります。

初期の Google の検索エンジンの中心にあった順位づけであるページランクは、ランダムな閲覧者の定常分布です。閲覧者は確率 \(\alpha\)（減衰係数、ふつうは \(0.85\)）で今のページのリンクをランダムにたどり、それ以外のとき、あるいはリンクのないページからは、一様に選んだページへ跳びます。Google 行列 \(G=\alpha S+(1-\alpha)\tfrac1N\mathbf 1\mathbf 1^{\mathsf T}\) の成分はすべて正なので、連鎖は既約かつ非周期的で、\(\pi\) はただ1つです。

跳躍は速い混合も保証します。\(\mu-\pi\) の和は \(0\) なので一様な部分は打ち消し合い、各ステップで \(\pi\) までの距離は少なくとも \(\alpha\) 倍に縮みます。したがって \(|\lambda_2|\le\alpha\) で、ページが何十億あってもべき乗法は数十ステップで収束します。順位の高いページからリンクされるページほど順位が高くなるのです。""",
 [('PageRank','ページランク',r"\begin{aligned}\pi&=\pi G\\G&=\alpha S+\frac{1-\alpha}N\mathbf 1\mathbf 1^{\mathsf T}\end{aligned}"),
  ('Mixing','混合',r"\|\mu_n-\pi\|_{TV}\le\alpha^n\|\mu_0-\pi\|_{TV}"),
  ('Ergodic theorem','エルゴード定理',r"\frac1n\sum_{k<n}\mathbf 1[X_k=j]\xrightarrow{\text{a.s.}}\pi_j")],
 r"With \(\alpha=0.85\) the six pages rank \(C\approx0.338\), \(A\approx0.335\), \(B\approx0.175\), then \(D=F\approx0.053\) and \(E\approx0.047\). Page \(C\) is linked from three pages and passes its whole weight to \(A\), which is why \(A\) nearly ties with it although only \(C\) and \(D\) link to \(A\). The distance from any start falls below \(\tfrac14\) after \(4\) steps, and a single surfer's time shares over \(20\,000\) steps agree with \(\pi\) to about two decimals.",
 r"\(\alpha=0.85\) では6つのページの順位は \(C\approx0.338\)、\(A\approx0.335\)、\(B\approx0.175\)、続いて \(D=F\approx0.053\)、\(E\approx0.047\) です。ページ \(C\) は3つのページからリンクされ、その重みのすべてを \(A\) に渡します。\(A\) にリンクしているのは \(C\) と \(D\) だけなのに、\(A\) が \(C\) とほぼ並ぶのはそのためです。どの出発点からも距離は \(4\) ステップで \(\tfrac14\) を下回り、\(20\,000\) ステップの間の1人の閲覧者の時間の割合は、小数第2位程度まで \(\pi\) と一致します。",
 r"The ergodic theorem is a statement about one infinite run; any finite run has fluctuations of order \(1/\sqrt n\), larger when the chain mixes slowly. The original PageRank also had refinements, such as personalized jump distributions, not modeled here.",
 r"エルゴード定理は1本の無限の実行についての主張で、有限の実行には \(1/\sqrt n\) 程度のゆらぎがあり、連鎖の混合が遅いほど大きくなります。元のページランクには、個人ごとの跳躍分布のような改良もありましたが、ここではモデル化していません。",
 r'Why does the random jump with probability \(1-\alpha\) guarantee a unique PageRank?',r'確率 \(1-\alpha\) のランダムな跳躍があると、ページランクがただ1つに決まるのはなぜですか？',
 r"It makes every entry of \(G\) positive, so the chain is irreducible and aperiodic; then the stationary distribution is unique (Perron–Frobenius) and every start converges to it.",r"\(G\) のすべての成分が正になるので、連鎖は既約かつ非周期的になります。すると定常分布はただ1つで（ペロン・フロベニウス）、どの出発点からもそれに収束します。",
 [p('alpha',r'Damping factor \(\alpha\)',r'減衰係数 \(\alpha\)',.5,.95,.05,.85),p('steps',r'Steps \(n\)',r'ステップ数 \(n\)',0,40,1,5),['start','Starting page','出発するページ',1,6,1,5,[['A','A'],['B','B'],['C','C'],['D','D'],['E','E'],['F','F']]]])])

# Next expansion batch: differential forms and relativity.
add_expansion('differential-forms','Differential forms: circulation, curl, and pullbacks','微分形式：循環・カール・引き戻し',r"""Differential forms are the objects that integrals are made of. A 1-form such as \(\omega=P\,dx+Q\,dy\) is integrated along curves, a 2-form such as \(f\,dx\wedge dy\) over surfaces, and a 3-form over regions of space. The wedge product \(\wedge\) is antisymmetric, \(dx\wedge dy=-dy\wedge dx\), so forms keep track of orientation automatically, and under a change of variables a form transforms by pullback, which multiplies by the Jacobian determinant.

One operation, the exterior derivative \(d\), turns a \(k\)-form into a \((k+1)\)-form and unifies the gradient, the curl and the divergence of vector calculus. It satisfies \(d^2=0\), because mixed partial derivatives are equal, and it obeys the general Stokes theorem \(\int_{\partial M}\omega=\int_Md\omega\): the integral of a form over the boundary of a region equals the integral of its derivative over the region. The fundamental theorem of calculus, Green's theorem, the classical Stokes theorem and the divergence theorem are all this one statement.

A form is closed when \(d\omega=0\) and exact when \(\omega=d\eta\); every exact form is closed, and on a region with holes the closed forms that are not exact detect the holes, which is the start of de Rham cohomology.

The experiments integrate 1-forms along paths, check Stokes on a disk and a cap, pull back the area form, watch \(d^2=0\) cancel the corners of a square, follow the winding form around the punctured plane, and push a surface around in space with its boundary fixed.""",r"""微分形式は積分を組み立てる部品です。\(\omega=P\,dx+Q\,dy\) のような1形式は曲線に沿って、\(f\,dx\wedge dy\) のような2形式は曲面上で、3形式は空間の領域で積分します。ウェッジ積 \(\wedge\) は反対称で \(dx\wedge dy=-dy\wedge dx\) なので、形式は向きを自動的に記録します。変数変換のもとで形式は引き戻しによって変換され、そのときヤコビ行列式が掛かります。

外微分 \(d\) というただ1つの操作が \(k\) 形式を \((k+1)\) 形式に変え、ベクトル解析の勾配・回転・発散をまとめます。混合偏導関数が等しいので \(d^2=0\) が成り立ち、一般のストークスの定理 \(\int_{\partial M}\omega=\int_Md\omega\) が成り立ちます。領域の境界上での形式の積分は、領域上でのその微分の積分に等しいということです。微積分学の基本定理、グリーンの定理、古典的なストークスの定理、発散定理はすべてこの1つの主張です。

\(d\omega=0\) となる形式を閉形式、\(\omega=d\eta\) と書ける形式を完全形式といいます。完全形式はすべて閉形式で、穴のある領域では完全でない閉形式が穴を検出します。これがド・ラーム・コホモロジーの出発点です。

ここでの実験では、経路に沿って1形式を積分し、円板と球冠でストークスの定理を確かめ、面積形式を引き戻し、\(d^2=0\) が正方形の角を打ち消す様子を見て、穴のあいた平面で回転形式を追い、境界を固定したまま空間で曲面を押し動かします。""",'geometry','Multivariable calculus and differential geometry','多変数微積分と微分幾何','MIT OpenCourseWare · Differential Forms','https://ocw.mit.edu/courses/18-950-differential-geometry-fall-2008/',[
L('line-integral','1. A line integral','1. 線積分',
 r"""A 1-form \(\omega=P\,dx+Q\,dy\) eats a velocity vector and returns a number, \(\omega(\dot\gamma)=P\dot x+Q\dot y\), so it can be integrated along any oriented path: \(\int_\gamma\omega=\int_0^1\omega_{\gamma(t)}(\dot\gamma(t))\,dt\), the same number for every parametrization that keeps the direction. Here the path is a circle traced a chosen number of turns.

Try: Choose a form, drag the center of the path, and compare how much each whole turn adds to the integral.

The path is colored by the sign of \(\omega(\dot\gamma)\): warm where it runs with the arrows of the form, cool where it runs against them, thicker where the contribution is larger. The graph on the right shows the integral accumulating as the path is traced.

Choose the form. The exact form \(d(xy)\) obeys the fundamental theorem for line integrals: its integral is the change of \(xy\) between the ends, and every whole turn adds nothing. The form \(-y\,dx+x\,dy\) has \(d\omega=2\,dx\wedge dy\), so each turn adds twice the enclosed area. The angle form \(d\theta\) is the interesting one: away from the origin \(d(d\theta)=0\), so it is closed, yet a turn around the hole adds \(2\pi\). Drag the center of the path across the origin and watch the integral per turn jump between \(0\) and \(2\pi\).""",
 r"""1形式 \(\omega=P\,dx+Q\,dy\) は速度ベクトルを受け取って数 \(\omega(\dot\gamma)=P\dot x+Q\dot y\) を返すので、向きのついた任意の経路に沿って積分できます。\(\int_\gamma\omega=\int_0^1\omega_{\gamma(t)}(\dot\gamma(t))\,dt\) で、向きを保つどんなパラメータ付けでも同じ値になります。ここでは経路は、選んだ回数だけたどる円です。

試す：形式を選び、経路の中心をドラッグして、1周ごとに積分がどれだけ増えるかを比べてください。

経路は \(\omega(\dot\gamma)\) の符号で色分けしています。形式の矢印に沿って進むところは暖色、逆らうところは寒色で、寄与が大きいほど太く描きます。右のグラフは、経路をたどるにつれて積み上がる積分です。

形式を選んでください。完全形式 \(d(xy)\) は線積分の基本定理に従い、積分は両端での \(xy\) の差で、1周ごとの寄与は 0 です。形式 \(-y\,dx+x\,dy\) は \(d\omega=2\,dx\wedge dy\) なので、1周ごとに囲む面積の2倍が加わります。興味深いのは角度形式 \(d\theta\) です。原点以外では \(d(d\theta)=0\) なので閉形式ですが、穴のまわりを1周すると \(2\pi\) 加わります。経路の中心をドラッグして原点をまたがせ、1周あたりの積分が \(0\) と \(2\pi\) の間で跳ぶ様子を見てください。""",
 [('Line integral','線積分',r"\int_\gamma\omega=\int_0^1\omega_{\gamma(t)}(\dot\gamma(t))\,dt"),
  ('Exact form','完全形式',r"\int_\gamma df=f(\gamma(1))-f(\gamma(0))")],
 r"For \(\omega=d\theta=\frac{-y\,dx+x\,dy}{x^2+y^2}\) on the circle \(x=r\cos t\), \(y=r\sin t\): \(\omega(\dot\gamma)=\frac{r^2\sin^2t+r^2\cos^2t}{r^2}=1\), so one turn gives \(\int_0^{2\pi}1\,dt=2\pi\). A circle that does not enclose the origin gives 0.",
 r"円 \(x=r\cos t\)、\(y=r\sin t\) 上の \(\omega=d\theta=\frac{-y\,dx+x\,dy}{x^2+y^2}\) では \(\omega(\dot\gamma)=\frac{r^2\sin^2t+r^2\cos^2t}{r^2}=1\) なので、1周で \(\int_0^{2\pi}1\,dt=2\pi\) です。原点を囲まない円では 0 になります。",
 r"\(d\theta\) satisfies \(d\omega=0\) away from the origin, but it is not the differential of any function on the punctured plane; path independence needs an exact form, or a closed form on a simply connected domain.",
 r"\(d\theta\) は原点以外で \(d\omega=0\) を満たしますが、穴のあいた平面上のどの関数の微分でもありません。経路によらないためには、完全形式か、単連結な領域上の閉形式である必要があります。",
 r'What changes when the path winds around a hole?',r'経路が穴のまわりを回ると何が変わりますか？',
 r"A closed form can have nonzero circulation around a missing point: \(d\theta\) gives \(2\pi\) per turn around the origin, even though \(d(d\theta)=0\) everywhere it is defined.",r"閉形式でも、除かれた点のまわりでは循環が 0 でないことがあります。\(d\theta\) は定義されるところではどこでも \(d(d\theta)=0\) ですが、原点のまわり1周ごとに \(2\pi\) を与えます。",
 [['field',r'1-form \(\omega\)',r'1形式 \(\omega\)',0,2,1,2,[['d(xy)','d(xy)'],['−y dx + x dy','−y dx + x dy'],['dθ','dθ']]],p('radius','Path radius','経路半径',.2,1.5,.05,.8),p('turns','Turns','回転数',.25,2,.25,1)]),
L('stokes','2. Stokes’ theorem','2. ストークスの定理',
 r"""Stokes' theorem in the plane, also called Green's theorem, says that the circulation of a 1-form around the boundary of a region equals the integral of its exterior derivative over the region: \(\oint_{\partial S}\omega=\iint_Sd\omega\), where \(d(P\,dx+Q\,dy)=(\partial_xQ-\partial_yP)\,dx\wedge dy\). The reason is local. Around a tiny square the circulation is its area times \(\partial_xQ-\partial_yP\), and when the region is cut into tiny squares the shared inner edges are traversed twice in opposite directions and cancel, leaving only the outer boundary.

Try: Drag the violet center and the gold edge of the loop.

Here \(\omega=(-\tfrac y2+\tfrac{y^3}3)\,dx\) \(+\,(\tfrac x2-\tfrac{x^3}3+0.4x^2)\,dy\), so \(d\omega=(1-x^2-y^2+0.8x)\,dx\wedge dy\): the floor is warm in the middle, where \(d\omega>0\), and cool outside the dashed circle. The graph checks the theorem for every radius about the chosen center at once: the circulation (line) and the area integral (dots) coincide.

In space, \(\omega\) is the vector field \(\mathbf F=(P,Q,0)\) and \(d\omega\) is the vertical curl. Raise the cap: its flux, computed on the curved surface with its own normal, stays equal to the circulation, because both caps share the same boundary. Reversing the orientation flips both sides together.""",
 r"""平面のストークスの定理（グリーンの定理とも呼ばれます）は、領域の境界をまわる1形式の循環が、その外微分の領域上の積分に等しいことを述べます。\(\oint_{\partial S}\omega=\iint_Sd\omega\) で、\(d(P\,dx+Q\,dy)=(\partial_xQ-\partial_yP)\,dx\wedge dy\) です。理由は局所的です。小さな正方形のまわりの循環はその面積の \(\partial_xQ-\partial_yP\) 倍で、領域を小さな正方形に切り分けると、共有された内側の辺は逆向きに2回たどられて打ち消し合い、外側の境界だけが残ります。

試す：輪の紫の中心と金色の縁をドラッグしてください。

ここでは \(\omega=(-\tfrac y2+\tfrac{y^3}3)\,dx\) \(+\,(\tfrac x2-\tfrac{x^3}3+0.4x^2)\,dy\) なので \(d\omega=(1-x^2-y^2+0.8x)\,dx\wedge dy\) です。床は \(d\omega>0\) の中央で暖色、破線の円の外で寒色です。グラフは、選んだ中心のまわりのあらゆる半径について定理を一度に確かめます。循環（線）と面積分（点）が一致します。

空間では \(\omega\) はベクトル場 \(\mathbf F=(P,Q,0)\)、\(d\omega\) は鉛直方向の回転です。球冠を持ち上げてください。曲がった曲面上で自分の法線を使って計算した流束は、2つの曲面が同じ境界をもつので、循環と等しいままです。向きを反転すると両辺が同時に符号を変えます。""",
 [("Stokes' theorem",'ストークスの定理',r"\oint_{\partial S}\omega=\iint_S d\omega"),
  ('Exterior derivative','外微分',r"\begin{aligned}&d(P\,dx+Q\,dy)\\&\quad{}=(\partial_xQ-\partial_yP)\,dx\wedge dy\end{aligned}")],
 r"For the unit disk centered at the origin, \(\iint(1-x^2-y^2+0.8x)\,dA\) \(=\pi-\tfrac\pi2+0=\tfrac\pi2\approx1.571\), since \(\iint r^2\,dA=\tfrac\pi2\) and the \(x\) term integrates to 0 by symmetry. The circulation of \(\omega\) around the unit circle gives the same \(\tfrac\pi2\).",
 r"原点を中心とする単位円板では \(\iint r^2\,dA=\tfrac\pi2\)、\(x\) の項は対称性から 0 なので、\(\iint(1-x^2-y^2+0.8x)\,dA\) \(=\pi-\tfrac\pi2+0=\tfrac\pi2\approx1.571\) です。単位円のまわりの \(\omega\) の循環も同じ \(\tfrac\pi2\) を与えます。",
 r"Equality assumes a smooth form on the whole region and an oriented surface whose boundary carries the induced orientation: counterclockwise when the normal points up.",
 r"等式には、領域全体で滑らかな形式と、誘導された向きを境界にもつ向き付き曲面が必要です。法線が上向きなら境界は反時計回りです。",
 r'Why do both sides change sign together?',r'両辺の符号が同時に変わるのはなぜですか？',
 r"Reversing the orientation of the surface reverses the induced orientation of its boundary, so the line integral and the surface integral both flip.",r"曲面の向きを反転すると、境界に誘導される向きも反転するので、線積分と面積分の両方の符号が変わるためです。",
 [p('radius','Disk radius','円板半径',.2,1.5,.05,.8),['orientation','Orientation','向き',-1,1,2,1,[['Clockwise','時計回り'],['Counterclockwise','反時計回り']]],p('cap','Cap height','キャップの高さ',0,1.5,.05,.6)]),
L('pullback','3. Pullbacks and area','3. 引き戻しと面積',
 r"""A smooth map \(\phi\) from a \((u,v)\) square into the \((x,y)\) plane pulls forms back: \(\phi^*(f\,dx\wedge dy)\) \(=f(\phi(u,v))\det D\phi\,du\wedge dv\). This is the change-of-variables formula written in the language of forms, and it explains the Jacobian determinant: a tiny cell with sides \(du\) and \(dv\) is carried to an approximate parallelogram spanned by the columns of \(D\phi\), whose signed area is \(\det D\phi\,du\,dv\).

Try: Drag the small gold cell: its image on the right, computed exactly, nearly fills the dashed parallelogram \(D\phi\) applied to the cell, and the readout compares the signed area ratio with \(\det D\phi\).

The map here is \(\phi(u,v)=(su+kv,\ v+cu^2)\), with a stretch \(s\), a shear \(k\) and a bend \(c\), chosen so that \(\det D\phi=s-2cku\) depends on \(u\) alone. On the left the square is colored by the determinant, warm where the map keeps orientation and cool where it reverses it.

Increase the bend and the shear until a fold line, where \(\det D\phi=0\), enters the square. Beyond it the image folds back over itself and orientation reverses, so the integral of the pullback counts the overlapping sheets with opposite signs.""",
 r"""\((u,v)\) 正方形から \((x,y)\) 平面への滑らかな写像 \(\phi\) は形式を引き戻します。\(\phi^*(f\,dx\wedge dy)\) \(=f(\phi(u,v))\det D\phi\,du\wedge dv\) です。これは変数変換の公式を形式の言葉で書いたもので、ヤコビ行列式の意味を説明します。辺が \(du\) と \(dv\) の小さなセルは、\(D\phi\) の列が張るほぼ平行四辺形に運ばれ、その符号付き面積は \(\det D\phi\,du\,dv\) です。

試す：金色の小さなセルをドラッグしてください。右の厳密に計算した像は、セルに \(D\phi\) を施した破線の平行四辺形をほぼ埋め、読み取り欄で符号付き面積比と \(\det D\phi\) を比べます。

ここでの写像は \(\phi(u,v)=(su+kv,\ v+cu^2)\) で、伸び \(s\)、せん断 \(k\)、曲げ \(c\) をもち、\(\det D\phi=s-2cku\) が \(u\) だけによるように選んであります。左では正方形を行列式で色分けし、写像が向きを保つところを暖色、反転するところを寒色で示します。

曲げとせん断を大きくすると、\(\det D\phi=0\) となる折り目が正方形に入ってきます。その先では像が折り返して重なり、向きが反転するので、引き戻しの積分は重なった部分を逆の符号で数えます。""",
 [('Pullback','引き戻し',r"\begin{aligned}&\phi^*(f\,dx\wedge dy)\\&\quad{}=f(\phi(u,v))\,\det D\phi\;du\wedge dv\end{aligned}"),
  ('Determinant of this map','この写像の行列式',r"\det D\phi=s-2cku")],
 r"With \(s=1.2\), \(k=0.3\), \(c=0.4\): \(D\phi=\begin{pmatrix}1.2&0.3\\0.8u&1\end{pmatrix}\), so \(\det D\phi=1.2-0.24u\). At \(u=0.5\) a cell of area \(0.09\) maps to area about \(1.08\times0.09\approx0.097\), and the fold line \(u=5\) lies far outside the square.",
 r"\(s=1.2\)、\(k=0.3\)、\(c=0.4\) では \(D\phi=\begin{pmatrix}1.2&0.3\\0.8u&1\end{pmatrix}\) なので \(\det D\phi=1.2-0.24u\) です。\(u=0.5\) では面積 \(0.09\) のセルが面積約 \(1.08\times0.09\approx0.097\) に写り、折り目 \(u=5\) は正方形のはるか外にあります。",
 r"The map is chosen for its simple Jacobian. Where it folds, the integral of the pullback counts overlapping parts of the image with opposite signs.",
 r"この写像はヤコビアンが簡単になるように選んだものです。折り返しがあると、引き戻しの積分は像の重なった部分を逆の符号で数えます。",
 r'What does the determinant encode?',r'行列式は何を表しますか？',
 r"The signed local area scale of the map: its size is the area factor, and its sign says whether orientation is kept or reversed.",r"写像の符号付き局所面積倍率です。大きさが面積の倍率、符号が向きを保つか反転するかを表します。",
 [p('scale',r'Horizontal scale \(s\)',r'横方向の倍率 \(s\)',.5,2,.05,1.2),p('shear',r'Shear \(k\)',r'せん断 \(k\)',-1,1,.05,.3),p('bend',r'Bend \(c\)',r'曲げ \(c\)',0,1,.05,.4)]),
L('df-exterior-d','4. The exterior derivative and d² = 0','4. 外微分と d² = 0',
 r"""The exterior derivative of a function is its differential \(df=\partial_xf\,dx+\partial_yf\,dy\), and the exterior derivative of a 1-form is \(d(P\,dx+Q\,dy)=(\partial_xQ-\partial_yP)\,dx\wedge dy\). Applying \(d\) twice always gives zero: \(d(df)=(\partial_x\partial_yf-\partial_y\partial_xf)\,dx\wedge dy=0\), because mixed partial derivatives of a smooth function are equal. In space the same identity reads \(\nabla\times\nabla f=0\) and \(\nabla\cdot(\nabla\times\mathbf A)=0\).

Try: Drag the square anywhere and resize it from its corner: while \(k=0\), the four edge integrals always add up to \(0\).

Stokes' theorem turns \(d^2=0\) into a statement about boundaries: the boundary of a region has no boundary, \(\partial\partial=0\). Watch it happen on a square \(Q\) with corners \(A,B,C,D\). The color is a potential \(f\), and the arrows are \(\omega=df+\tfrac k2(x\,dy-y\,dx)\).

With \(k=0\) the form is exact, and the integral along each edge is just \(f(\text{end})-f(\text{start})\): the bars on the right show four edge integrals whose sum telescopes, each corner value added once and subtracted once, so the circulation \(\oint_{\partial Q}df\) is zero for every square. Drag the square anywhere and resize it from its corner: the sum stays zero. Now raise \(k\). The added part has \(d\omega=k\,dx\wedge dy\), the corners no longer cancel, and the circulation becomes \(k\) times the area \(h^2\), wherever the square sits.""",
 r"""関数の外微分はその微分 \(df=\partial_xf\,dx+\partial_yf\,dy\) で、1形式の外微分は \(d(P\,dx+Q\,dy)=(\partial_xQ-\partial_yP)\,dx\wedge dy\) です。\(d\) を2回施すと常に 0 になります。滑らかな関数の混合偏導関数は等しいので \(d(df)=(\partial_x\partial_yf-\partial_y\partial_xf)\,dx\wedge dy=0\) です。空間では同じ恒等式が \(\nabla\times\nabla f=0\) と \(\nabla\cdot(\nabla\times\mathbf A)=0\) になります。

試す：正方形を動かし、角から大きさを変えてください。\(k=0\) の間、4つの辺の積分の和はいつも \(0\) です。

ストークスの定理は \(d^2=0\) を境界についての主張に変えます。領域の境界には境界がない、つまり \(\partial\partial=0\) です。頂点 \(A,B,C,D\) をもつ正方形 \(Q\) で確かめましょう。色はポテンシャル \(f\)、矢印は \(\omega=df+\tfrac k2(x\,dy-y\,dx)\) です。

\(k=0\) では形式は完全で、各辺に沿った積分は単に \(f(\text{終点})-f(\text{始点})\) です。右の棒は4つの辺の積分を示し、その和は各角の値が1回足されて1回引かれるので打ち消し合い、循環 \(\oint_{\partial Q}df\) はどの正方形でも 0 です。正方形をどこへドラッグしても、角から大きさを変えても、和は 0 のままです。次に \(k\) を大きくしてください。加えた部分は \(d\omega=k\,dx\wedge dy\) をもつので角の値は打ち消し合わなくなり、循環は正方形の位置によらず面積 \(h^2\) の \(k\) 倍になります。""",
 [('Twice gives zero','2回施すと 0',r"\begin{aligned}d(df)&=\bigl(\partial_x\partial_yf-\partial_y\partial_xf\bigr)\,dx\wedge dy\\&=0\end{aligned}"),
  ('Stokes on the square','正方形でのストークス',r"\oint_{\partial Q}\omega=\iint_Qd\omega")],
 r"For \(f=x^2y-\tfrac{y^3}3\): \(df=2xy\,dx+(x^2-y^2)\,dy\), and \(\partial_x(x^2-y^2)-\partial_y(2xy)=2x-2x=0\). On the unit square \([0,1]^2\) the edges give \(f(1,0)-f(0,0)=0\), \(f(1,1)-f(1,0)=\tfrac23\), \(f(0,1)-f(1,1)=-1\), \(f(0,0)-f(0,1)=\tfrac13\), summing to 0.",
 r"\(f=x^2y-\tfrac{y^3}3\) では \(df=2xy\,dx+(x^2-y^2)\,dy\) で、\(\partial_x(x^2-y^2)-\partial_y(2xy)=2x-2x=0\) です。単位正方形 \([0,1]^2\) では各辺が \(f(1,0)-f(0,0)=0\)、\(f(1,1)-f(1,0)=\tfrac23\)、\(f(0,1)-f(1,1)=-1\)、\(f(0,0)-f(0,1)=\tfrac13\) を与え、和は 0 です。",
 r"Equality of mixed partials needs \(f\) to be twice continuously differentiable; the edge integrals are computed numerically and agree with the telescoping values to many digits.",
 r"混合偏導関数が等しいためには \(f\) が2回連続微分可能である必要があります。辺の積分は数値的に計算しており、打ち消し合いの値と多くの桁まで一致します。",
 r'Why is the circulation of an exact form zero around every closed loop?',r'完全形式の循環がどの閉じた輪でも 0 になるのはなぜですか？',
 r"Because \(\oint df=f(\text{end})-f(\text{start})\) and a closed loop ends where it starts; equivalently \(\iint d(df)=0\) since \(d^2=0\).",r"\(\oint df=f(\text{終点})-f(\text{始点})\) で、閉じた輪は出発点で終わるからです。同じことですが、\(d^2=0\) なので \(\iint d(df)=0\) です。",
 [['pot','Potential f','ポテンシャル f',0,2,1,0,[['polynomial','多項式'],['trigonometric','三角関数'],['exponential','指数関数']]],p('mix',r'Non-exact part \(k\)',r'完全でない部分 \(k\)',-2,2,.1,0),p('size',r'Side \(h\)',r'辺の長さ \(h\)',.2,1.6,.05,1)]),
L('df-winding','5. Closed but not exact: the winding form on the punctured plane','5. 閉形式だが完全でない：穴のあいた平面の回転形式',
 r"""On the plane with the origin removed, the angle form \(d\theta=\frac{-y\,dx+x\,dy}{x^2+y^2}\) is closed, \(d(d\theta)=0\), yet it is not exact: there is no function \(\theta\) on the whole punctured plane whose differential it is, because the polar angle cannot be defined continuously all the way round.

Try: Drag the six points so that the loop winds twice, once or not at all, and read the integral each time.

Locally it is exact. Cut the plane along a ray from the origin at angle \(\alpha\); on what remains, the branch of \(\theta\) with values in \([\alpha,\alpha+2\pi)\) is a genuine smooth function, shown by the color, and \(d\theta\) is its differential. So along any piece of path that does not cross the cut, \(\int d\theta\) is the change of the branch.

The loop is a smooth closed curve through six points you can drag; the presets wind once, twice, not at all, and once clockwise in a figure eight. On the right the violet dashed curve is the running integral and the teal curve is the branch value: they agree until the loop crosses the cut, where the branch jumps by \(2\pi\) and the integral carries on. Hence \(\oint d\theta=2\pi w\), where \(w\) is the winding number, the signed count of crossings of any cut.

Turn the cut: the crossings move but their signed count does not. Adding an exact form \(\lambda\,d(xy)\) changes nothing, since every closed form here is \(c\,d\theta+df\) and only \(c=\frac1{2\pi}\oint\omega\) is seen by loops.""",
 r"""原点を除いた平面では、角度形式 \(d\theta=\frac{-y\,dx+x\,dy}{x^2+y^2}\) は閉形式 \(d(d\theta)=0\) ですが、完全形式ではありません。極角を一周ぐるりと連続に定義することはできないので、穴のあいた平面全体で \(d\theta\) を微分にもつ関数 \(\theta\) は存在しません。

試す：6つの点をドラッグして輪を2回、1回、または0回まわらせ、そのつど積分を読み取ってください。

局所的には完全です。原点から角度 \(\alpha\) の半直線に沿って平面を切ると、残りの部分では値が \([\alpha,\alpha+2\pi)\) にある \(\theta\) の枝は本物の滑らかな関数になり（色で表示）、\(d\theta\) はその微分です。したがって切れ目を横切らない経路の部分では、\(\int d\theta\) は枝の変化量です。

輪は、ドラッグできる6つの点を通る滑らかな閉曲線です。プリセットは1回まわる輪、2回まわる輪、まわらない輪、そして時計回りに1回まわる8の字です。右図の紫の破線は積み上がる積分、青緑の曲線は枝の値です。輪が切れ目を横切るまでは一致し、横切ると枝は \(2\pi\) 跳びますが、積分はそのまま続きます。こうして \(\oint d\theta=2\pi w\) となります。\(w\) は回転数で、どの切れ目についても横切る符号付き回数です。

切れ目を回してみてください。横切る点は動きますが、符号付きの回数は変わりません。完全形式 \(\lambda\,d(xy)\) を加えても何も変わりません。ここでの閉形式はすべて \(c\,d\theta+df\) の形で、輪に見えるのは \(c=\frac1{2\pi}\oint\omega\) だけだからです。""",
 [('Angle form','角度形式',r"d\theta=\frac{-y\,dx+x\,dy}{x^2+y^2}"),
  ('Winding number','回転数',r"\oint_\gamma d\theta=2\pi\,w(\gamma)"),
  ('Cohomology','コホモロジー',r"H^1_{\mathrm{dR}}(\mathbb R^2\setminus0)\cong\mathbb R")],
 r"A loop that starts at \(\theta=0\), goes once counterclockwise around the origin and returns has a continuous angle running from \(0\) to \(2\pi\), so \(\oint d\theta=2\pi\) and \(w=1\). With the cut along the negative \(x\)-axis the branch jumps from \(\pi\) to \(-\pi\) once on the way, exactly where the integral and the branch part company.",
 r"\(\theta=0\) から出発し、原点のまわりを反時計回りに1回まわって戻る輪では、連続な角度が \(0\) から \(2\pi\) まで進むので \(\oint d\theta=2\pi\)、\(w=1\) です。切れ目を負の \(x\) 軸にとると、途中で枝が \(\pi\) から \(-\pi\) へ1回跳び、そこで積分と枝の値が分かれます。",
 r"The winding number is only defined for loops that avoid the origin; drag a point so that the curve passes through it and the integral is undefined. The numerical integral adds the small angle steps between closely spaced points on the curve, so it is exact up to rounding.",
 r"回転数は原点を避ける輪についてだけ定義されます。曲線が原点を通るように点をドラッグすると、積分は定義されません。数値積分は曲線上の密な点の間の小さな角度の増分を足し合わせるので、丸め誤差を除いて正確です。",
 r'Why is \(d\theta\) closed but not exact?',r'\(d\theta\) が閉形式なのに完全形式でないのはなぜですか？',
 r"Locally it is \(d\) of an angle function, so \(d(d\theta)=0\); but a loop around the origin gives \(2\pi\ne0\), which no exact form can give.",r"局所的には角度関数の \(d\) なので \(d(d\theta)=0\) ですが、原点のまわりの輪は \(2\pi\ne0\) を与え、完全形式ではそれは起こり得ないからです。",
 [['loop','Loop','輪',0,3,1,0,[['once around','1回まわる'],['twice around','2回まわる'],['misses the origin','原点を囲まない'],['figure eight','8の字']]],p('cut',r'Cut direction \(\alpha\) (°)',r'切れ目の向き \(\alpha\)（°）',0,355,5,230),p('lam',r'Exact part \(\lambda\)',r'完全形式の部分 \(\lambda\)',0,2,.1,0)]),
L('df-stokes-3d','6. The general Stokes theorem in space: one boundary, many surfaces','6. 空間での一般のストークスの定理：1つの境界と多くの曲面',
 r"""The general Stokes theorem \(\int_{\partial M}\omega=\int_Md\omega\) holds in every dimension. In space a vector field \(\mathbf F\) is the same thing as a 2-form \(\beta=F_1\,dy\wedge dz+F_2\,dz\wedge dx+F_3\,dx\wedge dy\), whose integral over a surface is the flux \(\iint\mathbf F\cdot\mathbf n\,dS\), and \(d\beta=(\nabla\cdot\mathbf F)\,dx\wedge dy\wedge dz\).

Try: Drag the gold top of the cap up or down, or the violet point to change the loop.

The loop \(C\) of radius \(R\) on the floor bounds the flat disk \(S_0\) and every cap \(S_h\) of the family \(z=h(1-\rho^2/R^2)\); the cap is colored by the flux density \(\mathbf F\cdot\mathbf n\), and the arrows show the field.

With the first field, \(\mathbf F=\nabla\times\mathbf A\) for \(\mathbf A=\tfrac{1+z}2(-y,x,0)\), the 2-form is exact, \(\beta=d\eta\), so Stokes for the surface says its flux through any cap is the circulation \(\oint_C\eta\): the flux stays at \(\pi R^2\) however far the cap is pushed, even below the floor, because the field squeezes in from the sides as it rises.

With the second field, \(\nabla\cdot\mathbf F=2\) and \(\beta\) is not closed. The cap and the disk together bound the region \(V\) between them, and Stokes for that solid region says the two fluxes differ by \(\iiint_Vd\beta=2\,\mathrm{vol}(V)\): the dashed line on the right rises with the height, and its gap from the flat line is exactly that volume term. The readout computes every number independently, on the curved surface itself.""",
 r"""一般のストークスの定理 \(\int_{\partial M}\omega=\int_Md\omega\) はどの次元でも成り立ちます。空間では、ベクトル場 \(\mathbf F\) は2形式 \(\beta=F_1\,dy\wedge dz+F_2\,dz\wedge dx+F_3\,dx\wedge dy\) と同じもので、その曲面上の積分は流束 \(\iint\mathbf F\cdot\mathbf n\,dS\)、\(d\beta=(\nabla\cdot\mathbf F)\,dx\wedge dy\wedge dz\) です。

試す：曲面の金色の頂点を上下にドラッグするか、紫の点で輪を変えてください。

床の半径 \(R\) の輪 \(C\) は、平らな円板 \(S_0\) と、曲面族 \(z=h(1-\rho^2/R^2)\) のすべての曲面 \(S_h\) の境界です。曲面は流束密度 \(\mathbf F\cdot\mathbf n\) で色分けし、矢印で場を示しています。

1つめの場は \(\mathbf A=\tfrac{1+z}2(-y,x,0)\) に対する \(\mathbf F=\nabla\times\mathbf A\) で、2形式は完全形式 \(\beta=d\eta\) です。曲面についてのストークスの定理から、どの曲面を通る流束も循環 \(\oint_C\eta\) に等しく、曲面をどこまで押しても、床の下へ押しても、流束は \(\pi R^2\) のままです。場は上がるにつれて横から絞り込まれるからです。

2つめの場は \(\nabla\cdot\mathbf F=2\) で、\(\beta\) は閉形式ではありません。曲面と円板はその間の領域 \(V\) の境界になり、この立体領域についてのストークスの定理から、2つの流束の差は \(\iiint_Vd\beta=2\,\mathrm{vol}(V)\) です。右図の破線は高さとともに上がり、水平な線との差がちょうどこの体積項です。読み取り欄はすべての数を、曲がった曲面そのものの上で独立に計算しています。""",
 [('Stokes, for a surface','曲面についてのストークス',r"\begin{aligned}&\int_{\partial M}\omega=\int_M d\omega:\\&\quad\iint_{S_h}d\eta=\oint_C\eta\end{aligned}"),
  ('Stokes, for a solid region','立体領域についてのストークス',r"\iint_{S_h}\beta-\iint_{S_0}\beta=\iiint_V d\beta")],
 r"For \(R=1\) and \(h=0.6\): the first field gives flux \(\pi\approx3.142\) through \(S_h\), the same as \(\oint_C\mathbf A\cdot d\mathbf r=\tfrac12\oint(x\,dy-y\,dx)=\pi\). The region under the cap has volume \(\pi R^2h/2=0.3\pi\), so the second field gives \(\pi+2\cdot0.3\pi=1.6\pi\approx5.027\).",
 r"\(R=1\)、\(h=0.6\) では、1つめの場の \(S_h\) を通る流束は \(\pi\approx3.142\) で、\(\oint_C\mathbf A\cdot d\mathbf r=\tfrac12\oint(x\,dy-y\,dx)=\pi\) と同じです。曲面の下の領域の体積は \(\pi R^2h/2=0.3\pi\) なので、2つめの場では \(\pi+2\cdot0.3\pi=1.6\pi\approx5.027\) です。",
 r"Orientations must match: the normal of each cap points upward and the loop runs counterclockwise seen from above. When the cap dips below the floor the region \(V\) lies under the disk, and its volume counts as negative.",
 r"向きはそろえる必要があります。各曲面の法線は上向きで、輪は上から見て反時計回りです。曲面が床の下へへこむと領域 \(V\) は円板の下にあり、その体積は負として数えます。",
 r'Why does the flux of a curl not depend on the surface?',r'回転の流束が曲面によらないのはなぜですか？',
 r"Because \(\nabla\cdot(\nabla\times\mathbf A)=0\), that is \(d(d\eta)=0\): two surfaces with the same boundary enclose a region on which the integrand of the difference vanishes.",r"\(\nabla\cdot(\nabla\times\mathbf A)=0\)、つまり \(d(d\eta)=0\) だからです。同じ境界をもつ2つの曲面は領域を囲み、その上で差の被積分関数が 0 になります。",
 [['field3','Field','場',0,1,1,0,[['curl A (divergence 0)','回転 A（発散 0）'],['divergence 2','発散 2']]],p('R',r'Loop radius \(R\)',r'輪の半径 \(R\)',.5,1.5,.05,1),p('h',r'Cap height \(h\)',r'曲面の高さ \(h\)',-1,1.5,.05,.6)])])

add_expansion('general-relativity','General relativity: curvature, clocks, and light','一般相対性理論：曲率・時計・光','Use a labeled embedding diagram, gravitational time dilation, and weak-field light deflection.','ラベル付き埋め込み図・重力時間遅れ・弱重力場の光偏向を調べます。','physics','Special relativity and differential geometry','特殊相対性理論と微分幾何','Einstein Online · General Relativity','https://www.einstein-online.info/en/spotlight/general-relativity/',[
L('gravity-well','1. An embedding diagram','1. 埋め込み図','Change the Schwarzschild radius and inspect a radial embedding profile. This is a spatial analogy, not a literal picture of spacetime.','シュワルツシルト半径を変え、動径方向の埋め込み断面を調べます。これは空間の類推であり、時空そのものの図ではありません。',r'z(r)=2\sqrt{r_s(r-r_s)},\qquad r>r_s','The surface becomes steep near the horizon in this two-dimensional embedding.','この二次元埋め込みでは地平面付近で曲面が急になります。','An embedding diagram adds an auxiliary Euclidean dimension and does not show time curvature.','埋め込み図は補助的なユークリッド次元を加えたもので、時間の曲率は示しません。','What is the extra vertical axis?','追加された垂直軸は何ですか？','It is a visualization coordinate used to display intrinsic spatial geometry.','内在的な空間幾何を表示するための可視化座標です。',[p('radius','Schwarzschild radius r_s','シュワルツシルト半径 r_s',.2,2,.05,1),p('distance','Radial distance r/r_s','動径距離 r/r_s',1.05,5,.05,2)]),
L('time-dilation','2. Gravitational time dilation','2. 重力時間遅れ','Move a clock outward from the horizon and compare its proper time with a distant reference clock.','時計を地平面から外へ動かし、固有時と遠方基準時計を比較します。',[r"\frac{\Delta\tau}{\Delta t}=\sqrt{1-\frac{r_s}{r}}"],'The lapse tends to zero as r approaches r_s and tends to one far away.','rがr_sに近づくと係数は0へ、遠方では1へ近づきます。','The formula is for a static clock outside a nonrotating spherical mass.','この式は非回転球対称質量の外部で静止する時計に適用します。','Which clock accumulates less proper time?','どの時計の固有時が短くなりますか？','The clock deeper in the gravitational field.','重力場の深い場所にある時計です。',[p('distance','Radius r/r_s','半径 r/r_s',1.05,8,.05,2)]),
L('light-deflection','3. Weak-field light deflection','3. 弱重力場の光偏向','Change the impact parameter and compare a bent ray with the weak-field estimate.','衝突パラメータを変え、曲がった光線と弱重力場近似を比較します。',r'\alpha\simeq\frac{4GM}{bc^2}=\frac{2r_s}{b}','The estimate is valid when the impact parameter is large compared with r_s.','衝突パラメータがr_sより十分大きいとき、この近似が有効です。','Near the photon sphere, the weak-field approximation fails dramatically.','光子球付近では弱重力場近似は大きく破綻します。','What reduces the deflection?','偏向を小さくするものは？','Increasing the impact parameter b.','衝突パラメータ b を大きくすることです。',[p('impact','Impact parameter b/r_s','衝突パラメータ b/r_s',2,20,.1,6)])])

# Next expansion batch: functional analysis and plasma physics.
add_expansion('functional-analysis','Functional analysis: norms, projections, and operators','関数解析：ノルム・射影・作用素',r"""Functional analysis studies infinite-dimensional vector spaces of functions with the tools of geometry and analysis: lengths given by norms, angles given by inner products, and linear operators between such spaces. Its two pillars have their own entries in this encyclopedia.

Banach spaces are complete normed spaces, and the Baire category theorem gives them the uniform boundedness principle, the open mapping theorem and, with the Hahn–Banach theorem, a rich supply of continuous linear functionals. Hilbert spaces carry an inner product, which brings orthogonal projection, orthonormal bases and the spectral theorem for compact self-adjoint operators. This entry is the overview.

Three facts set infinite dimensions apart. Norms that agree in finite dimensions become genuinely different. Bounded sets need not be compact, and the Arzelà–Ascoli theorem says which sets of continuous functions are. And the dual space of continuous linear functionals can be identified concretely: for \(C[0,1]\) it is the space of measures, by the Riesz–Markov theorem.

The experiments compare \(p\)-norms through their unit balls, project in a weighted inner product, find the spectrum of an operator by iteration, run the diagonal argument behind Arzelà–Ascoli, recover a measure from a functional on \(C[0,1]\), and watch a sequence of unit vectors escape into infinitely many dimensions.""",r"""関数解析は、関数からなる無限次元のベクトル空間を幾何と解析の道具で調べる分野です。ノルムによる長さ、内積による角度、そしてそうした空間の間の線形作用素を扱います。その2本の柱には、この百科事典にそれぞれ独立した項目があります。

バナッハ空間は完備なノルム空間で、ベールのカテゴリー定理から一様有界性原理と開写像定理が導かれ、ハーン・バナッハの定理によって連続線形汎関数が豊富に得られます。ヒルベルト空間は内積をもち、直交射影、正規直交基底、コンパクト自己共役作用素のスペクトル定理が使えます。この項目はその概観です。

無限次元を特別にする事実が3つあります。有限次元では同値なノルムが、本当に異なるものになります。有界集合はコンパクトとは限らず、連続関数のどの集合がコンパクトかはアルツェラ・アスコリの定理が教えてくれます。そして連続線形汎関数のなす双対空間は具体的に同定できます。\(C[0,1]\) では、リース・マルコフの定理により測度の空間です。

ここでの実験では、単位球を通して \(p\) ノルムを比べ、重み付き内積で射影し、反復によって作用素のスペクトルを求め、アルツェラ・アスコリの背後にある対角線論法を実行し、\(C[0,1]\) 上の汎関数から測度を復元し、単位ベクトルの列が無限に多くの次元へ逃げていく様子を見ます。""",'analysis','Linear algebra and real analysis','線形代数と実解析','MIT OpenCourseWare · Functional Analysis','https://ocw.mit.edu/courses/18-155-differential-analysis-fall-2015/',[
L('norms','1. Norms and unit balls','1. ノルムと単位球',
 r"""A norm assigns every vector a length \(\|x\|\) that is zero only for \(x=0\), scales as \(\|cx\|=|c|\,\|x\|\), and obeys the triangle inequality \(\|x+y\|\le\|x\|+\|y\|\). Everything functional analysis does with limits, continuity and completeness depends on the choice of norm, and the quickest way to see a norm is its unit ball \(\{x:\|x\|\le1\}\).

Try: Drag the tip of the vector \(x\): its \(p\)-norm is the factor by which the ball must be scaled to reach it, shown by the faint cage through \(x\).

The \(p\)-norms below form a family. In three dimensions the ball moves from the octahedron at \(p=1\) through the round sphere at \(p=2\) to the cube at \(p=\infty\), where the norm is the largest coordinate in absolute value; the solid curve is its slice by the plane \(x_3=0\), the two-dimensional ball. The triangle inequality is equivalent to the ball being convex, which is why the formula fails to be a norm for \(p<1\), where the ball caves in.

The right panel plots \(\|x\|_p\) against \(p\); it decreases toward \(\|x\|_\infty\), because a larger ball needs less scaling. In finite dimensions all these norms are equivalent, \(\|x\|_\infty\le\|x\|_p\le n^{1/p}\|x\|_\infty\), so they agree on which sequences converge. In infinite dimensions they do not: the sequence spaces \(\ell^1\subset\ell^2\subset\ell^\infty\) are genuinely different spaces.""",
 r"""ノルムは各ベクトルに長さ \(\|x\|\) を与えます。それは \(x=0\) のときだけ0で、\(\|cx\|=|c|\,\|x\|\) と拡大縮小し、三角不等式 \(\|x+y\|\le\|x\|+\|y\|\) を満たします。関数解析が極限・連続性・完備性について行うことはすべてノルムの選び方に依存し、ノルムを最も手早く見る方法はその単位球 \(\{x:\|x\|\le1\}\) です。

試す：ベクトル \(x\) の先端をドラッグしてください。その \(p\) ノルムは、\(x\) に届くまで球を拡大する倍率で、\(x\) を通る淡いかごがそれを示します。

下の \(p\) ノルムはその一族です。3次元では球は \(p=1\) の正八面体から \(p=2\) の丸い球を経て、ノルムが座標の絶対値の最大値になる \(p=\infty\) の立方体へ移ります。実線は平面 \(x_3=0\) による断面で、2次元の単位球です。三角不等式は球が凸であることと同値です。\(p<1\) で式がノルムにならないのは、球がへこむからです。

右の図は \(p\) に対する \(\|x\|_p\) で、\(\|x\|_\infty\) に向かって減少します。球が大きいほど拡大が少なくて済むからです。有限次元ではこれらのノルムはすべて同値で、\(\|x\|_\infty\le\|x\|_p\le n^{1/p}\|x\|_\infty\) なので、どの数列が収束するかについて一致します。無限次元ではそうはいきません。数列空間 \(\ell^1\subset\ell^2\subset\ell^\infty\) は本当に異なる空間です。""",
 [('The p-norm','p ノルム',r"\|x\|_p=\left(|x_1|^p+|x_2|^p+|x_3|^p\right)^{1/p}"),
  ('Largest coordinate','最大の座標',r"\|x\|_\infty=\max_i|x_i|=\lim_{p\to\infty}\|x\|_p")],
 r"For \(x=(3,-4,0)\): \(\|x\|_1=7\), \(\|x\|_2=5\), \(\|x\|_\infty=4\), and \(\|x\|_4=(81+256)^{1/4}\approx4.28\). The values decrease with \(p\), as the right panel shows.",
 r"\(x=(3,-4,0)\) では \(\|x\|_1=7\)、\(\|x\|_2=5\)、\(\|x\|_\infty=4\)、\(\|x\|_4=(81+256)^{1/4}\approx4.28\) です。右の図のとおり、値は \(p\) とともに減少します。",
 r"For \(p<1\) the formula still defines a unit ball, but the triangle inequality fails, so it is not a norm. The \(p=\infty\) cube is drawn exactly as the maximum norm.",
 r"\(p<1\) でも式は単位球を定めますが、三角不等式が成り立たないのでノルムではありません。\(p=\infty\) の立方体は最大ノルムとして正確に描いています。",
 'Which unit ball has the sharpest corners?','どの単位球の角が最も尖っていますか？',
 r"The \(p=1\) octahedron, a diamond in the plane: its corners lie on the coordinate axes.",r"\(p=1\) の正八面体（平面ではひし形）です。角は座標軸の上にあります。",
 [p('order',r'Exponent \(p\)',r'指数 \(p\)',.5,8,.1,2)]),
L('projection-hilbert','2. Orthogonal projection','2. 直交射影',
 r"""An inner product \(\langle a,b\rangle\) turns a normed space into a geometry with angles: it is linear in each argument, symmetric and positive, and it defines the norm \(\|a\|=\sqrt{\langle a,a\rangle}\). A complete inner-product space is a Hilbert space, and its central fact is the projection theorem: for every closed subspace \(M\) and every vector \(v\) there is exactly one closest point \(Pv\) in \(M\), and it is characterized by the orthogonality of the residual, \(\langle v-Pv,m\rangle=0\) for all \(m\in M\).

Try: Drag the vector \(v\) and the direction of the line.

For a line spanned by \(u\) the formula is below. The plane here carries the weighted inner product \(\langle a,b\rangle=a_1b_1+w\,a_2b_2\). The projection is the point of the line nearest to \(v\) in this geometry, which is where the smallest ball around \(v\) touches the line; the dashed ellipse is the unit ball of the inner product.

With \(w=1\) the inner product is the dot product, the balls are circles and the residual looks perpendicular. Raise \(w\) and the balls become ellipses: the projection moves, and the residual is orthogonal in the new inner product but not on the screen. The hollow dot marks the Euclidean foot for comparison.

The same picture governs function spaces, where least-squares approximation, Fourier partial sums and conditional expectation are all orthogonal projections in some \(L^2\).""",
 r"""内積 \(\langle a,b\rangle\) はノルム空間を角度のある幾何に変えます。内積は各変数について線形で、対称かつ正であり、ノルム \(\|a\|=\sqrt{\langle a,a\rangle}\) を定めます。完備な内積空間がヒルベルト空間で、その中心となる事実が射影定理です。閉部分空間 \(M\) と任意のベクトル \(v\) に対して、\(M\) の中で最も近い点 \(Pv\) がちょうど1つあり、残差の直交性 \(\langle v-Pv,m\rangle=0\)（すべての \(m\in M\)）で特徴づけられます。

試す：ベクトル \(v\) と直線の向きをドラッグしてください。

\(u\) が張る直線では下の式になります。ここでの平面には重み付き内積 \(\langle a,b\rangle=a_1b_1+w\,a_2b_2\) が入っています。射影はこの幾何で \(v\) に最も近い直線上の点で、\(v\) を中心とする最小の球が直線に接する点です。破線の楕円は内積の単位球です。

\(w=1\) では内積は通常の内積で、球は円になり、残差は垂直に見えます。\(w\) を上げると球は楕円になり、射影が動きます。残差は新しい内積では直交しますが、画面上では直角ではありません。中抜きの点は比較用のユークリッドの垂線の足です。

同じ図式が関数空間でも成り立ち、最小二乗近似、フーリエ部分和、条件付き期待値はどれもある \(L^2\) での直交射影です。""",
 [('Weighted inner product','重み付き内積',r"\langle a,b\rangle=a_1b_1+w\,a_2b_2"),
  ('Projection onto a line','直線への射影',r"\operatorname{proj}_u v=\frac{\langle v,u\rangle}{\langle u,u\rangle}u"),
  ('Residual','残差',r"\langle v-\operatorname{proj}_u v,\,u\rangle=0")],
 r"With \(w=2\), \(u=(1,1)\) and \(v=(2,0)\): \(\langle v,u\rangle=2\) and \(\langle u,u\rangle=3\), so \(Pv=\tfrac23(1,1)\). The residual \(v-Pv=(\tfrac43,-\tfrac23)\) has \(\langle v-Pv,u\rangle=\tfrac43-2\cdot\tfrac23=0\), although its dot product with \(u\) is \(\tfrac23\).",
 r"\(w=2\)、\(u=(1,1)\)、\(v=(2,0)\) では \(\langle v,u\rangle=2\)、\(\langle u,u\rangle=3\) なので \(Pv=\tfrac23(1,1)\) です。残差 \(v-Pv=(\tfrac43,-\tfrac23)\) は \(\langle v-Pv,u\rangle=\tfrac43-2\cdot\tfrac23=0\) を満たしますが、\(u\) との通常の内積は \(\tfrac23\) です。",
 r"The projection depends on the chosen inner product, not only on the drawn direction. In a Banach space that is not a Hilbert space a nearest point need not be unique, or even exist.",
 r"射影は図の方向だけでなく、選んだ内積にも依存します。ヒルベルト空間でないバナッハ空間では、最も近い点は一意とは限らず、存在しないことさえあります。",
 'What vanishes at the projection?','射影で何が0になりますか？',
 r"The inner product of the residual with the direction, \(\langle v-Pv,u\rangle=0\).",r"残差と方向の内積 \(\langle v-Pv,u\rangle=0\) です。",
 [p('x',r'Vector \(v\), first component',r'ベクトル \(v\) の第1成分',-2,2,.1,1.2),p('y',r'Vector \(v\), second component',r'ベクトル \(v\) の第2成分',-2,2,.1,.8),p('angle','Subspace angle (degrees)','部分空間の角度（度）',0,180,1,5),p('w',r'Weight \(w\) in the inner product',r'内積の重み \(w\)',1,4,.1,1)]),
L('operator-spectrum','3. Operator spectrum','3. 作用素のスペクトル',
 r"""The spectrum of a bounded operator \(A\) is the set of numbers \(\lambda\) for which \(A-\lambda I\) has no bounded inverse. For a matrix this happens exactly when \(A-\lambda I\) has a nonzero kernel, so the spectrum is the set of eigenvalues. In infinite dimensions there is more to it: \(A-\lambda I\) can be injective without being onto, and the spectrum can contain whole intervals with no eigenvalues at all.

Try: Drag the vector \(x\) and watch its iterates turn toward one of the two eigenlines.

The operator here has eigenvalues \(\lambda_1\) and \(\lambda_2\) along two eigenvectors \(60^\circ\) apart, so \(A=P\operatorname{diag}(\lambda_1,\lambda_2)P^{-1}\). Repeated action on a vector \(x\), which you can drag, multiplies its component along each eigenvector by that eigenvalue, so \(A^nx\) and the image of the unit circle turn toward the eigenline whose eigenvalue is largest in size, and the ratio \(\|A^nx\|/\|A^{n-1}x\|\) tends to the spectral radius \(\max|\lambda_i|\). This is the power method.

The right panel plots the smallest singular value of \(A-\lambda I\) as \(\lambda\) runs along the real line. It measures how close \(A-\lambda I\) is to a non-invertible operator, and it touches zero exactly on the spectrum. Gelfand's formula \(r(A)=\lim_{n\to\infty}\|A^n\|^{1/n}\) holds for every bounded operator on a Banach space, which is why iterates reveal the size of the spectrum.""",
 r"""有界作用素 \(A\) のスペクトルは、\(A-\lambda I\) が有界な逆をもたない数 \(\lambda\) の集合です。行列では、これは \(A-\lambda I\) の核が0でないときにちょうど起こるので、スペクトルは固有値の集合です。無限次元ではそれだけではありません。\(A-\lambda I\) が単射でも全射でないことがあり、固有値をまったく含まない区間がまるごとスペクトルになることもあります。

試す：ベクトル \(x\) をドラッグし、反復した像が2本の固有直線の一方へ向きを変える様子を見てください。

ここでの作用素は、60°離れた2本の固有ベクトルに沿って固有値 \(\lambda_1\)、\(\lambda_2\) をもち、\(A=P\operatorname{diag}(\lambda_1,\lambda_2)P^{-1}\) です。ドラッグできるベクトル \(x\) に繰り返し作用させると、各固有ベクトル方向の成分にその固有値が掛かります。そのため \(A^nx\) と単位円の像は、絶対値の最も大きい固有値の固有直線へ向かい、比 \(\|A^nx\|/\|A^{n-1}x\|\) はスペクトル半径 \(\max|\lambda_i|\) に近づきます。これがべき乗法です。

右の図は、\(\lambda\) が実軸上を動くときの \(A-\lambda I\) の最小特異値です。これは \(A-\lambda I\) が可逆でない作用素にどれだけ近いかを測り、スペクトル上でちょうど0に触れます。ゲルファントの公式 \(r(A)=\lim_{n\to\infty}\|A^n\|^{1/n}\) はバナッハ空間上のすべての有界作用素で成り立ちます。反復でスペクトルの大きさがわかるのはこのためです。""",
 [('Spectrum','スペクトル',r"\begin{aligned}\sigma(A)&=\{\lambda:\ \det(A-\lambda I)=0\}\\&=\{\lambda_1,\lambda_2\}\end{aligned}"),
  ('Smallest singular value','最小の特異値',r"\sigma_{\min}(A-\lambda I)=0\iff\lambda\in\sigma(A)")],
 r"With \(\lambda_1=1.2\), \(\lambda_2=0.5\) and eigenvectors \(e_1=(1,0)\), \(e_2=(\cos60^\circ,\sin60^\circ)\), write \(x=a\,e_1+b\,e_2\). Then \(A^nx=1.2^na\,e_1+0.5^nb\,e_2\): after four steps the \(e_2\) part is down to \(\tfrac1{16}\) of its size while the \(e_1\) part has grown by \(1.2^4\approx2.07\), so \(A^4x\) lies close to the \(e_1\) line.",
 r"\(\lambda_1=1.2\)、\(\lambda_2=0.5\)、固有ベクトル \(e_1=(1,0)\)、\(e_2=(\cos60^\circ,\sin60^\circ)\) とし、\(x=a\,e_1+b\,e_2\) と書きます。すると \(A^nx=1.2^na\,e_1+0.5^nb\,e_2\) です。4回の作用で \(e_2\) 成分は \(\tfrac1{16}\) に縮み、\(e_1\) 成分は \(1.2^4\approx2.07\) 倍に伸びるので、\(A^4x\) は \(e_1\) の直線のすぐ近くにあります。",
 r"Because the eigenvectors are not orthogonal, \(\|Ax\|\) can exceed \(\max|\lambda_i|\,\|x\|\) for a few steps before the eigenvalues take over: the operator norm equals the spectral radius only for normal operators.",
 r"固有ベクトルが直交していないので、固有値が支配するまでの数ステップでは \(\|Ax\|\) が \(\max|\lambda_i|\,\|x\|\) を超えることがあります。作用素ノルムがスペクトル半径に等しいのは正規作用素だけです。",
 'What happens when an eigenvalue crosses zero?','固有値が0を横切ると何が起こりますか？',
 r"At \(\lambda_i=0\) the operator itself is not invertible: it collapses the plane onto the other eigenline, and \(0\in\sigma(A)\).",r"\(\lambda_i=0\) では作用素そのものが可逆でなくなります。平面をもう一方の固有直線に潰し、\(0\in\sigma(A)\) となります。",
 [p('lambda1',r'Eigenvalue \(\lambda_1\)',r'固有値 \(\lambda_1\)',-2,2,.1,1.2),p('lambda2',r'Eigenvalue \(\lambda_2\)',r'固有値 \(\lambda_2\)',-2,2,.1,.5),p('steps',r'Iteration count \(n\)',r'反復回数 \(n\)',0,8,1,4)]),
L('fa-ascoli','4. Arzelà–Ascoli: equicontinuity and the diagonal argument','4. アルツェラ・アスコリの定理：同程度連続性と対角線論法',
 r"""In \(\mathbb R^n\) every bounded sequence has a convergent subsequence. In the space \(C[0,1]\) of continuous functions with the uniform norm \(\|f\|_\infty=\max|f|\) this fails: the functions \(x^n\) are bounded by 1, but a uniform limit of a subsequence would have to be continuous and equal to the discontinuous pointwise limit.

Try: Choose a family and a number of stages.

The Arzelà–Ascoli theorem names the missing ingredient. A family \(\mathcal F\) is equicontinuous if one \(\delta\) works for every member: for each \(\varepsilon>0\) there is \(\delta>0\) with \(|f(x)-f(y)|<\varepsilon\) whenever \(|x-y|<\delta\), for all \(f\in\mathcal F\). A bounded, equicontinuous sequence in \(C[0,1]\) has a uniformly convergent subsequence, and a set in \(C[0,1]\) has compact closure exactly when it is bounded and equicontinuous.

The proof is the diagonal argument, which the experiment runs. Take the points \(\tfrac12,\tfrac14,\tfrac34,\tfrac18,\dots\); at the \(k\)th point keep only the half of the current functions whose values there are closest together, and repeat.

The faint curves are members of the family and the bold ones are the survivors; the right panel plots the family's modulus of continuity \(\omega(\delta)=\sup_f\sup_{|x-y|\le\delta}|f(x)-f(y)|\), which tends to 0 exactly for an equicontinuous family. For random functions with slopes at most \(L\), \(\omega(\delta)\le L\delta\), and the survivors close up uniformly as the stages accumulate. For steps \(\tanh(n(x-c_n))\) that steepen without bound, and for \(\sin2\pi nx\), \(\omega\) stays near 2 however small \(\delta\) is, and the survivors agree at the chosen points but stay far apart elsewhere.""",
 r"""\(\mathbb R^n\) では有界な数列はすべて収束する部分列をもちます。一様ノルム \(\|f\|_\infty=\max|f|\) をもつ連続関数の空間 \(C[0,1]\) ではこれが成り立ちません。関数 \(x^n\) は1で抑えられますが、部分列の一様極限は連続でなければならず、しかも不連続な各点極限に一致しなければならないからです。

試す：関数族と段数を選んでください。

足りない条件を教えてくれるのがアルツェラ・アスコリの定理です。関数族 \(\mathcal F\) が同程度連続であるとは、1つの \(\delta\) がすべての元に通用することです。つまり各 \(\varepsilon>0\) に対して \(\delta>0\) があり、すべての \(f\in\mathcal F\) について \(|x-y|<\delta\) なら \(|f(x)-f(y)|<\varepsilon\) となります。\(C[0,1]\) の有界で同程度連続な列は一様収束する部分列をもち、\(C[0,1]\) の集合の閉包がコンパクトであるのは、その集合が有界かつ同程度連続であるときに限ります。

証明は対角線論法で、この実験はそれを実行します。点 \(\tfrac12,\tfrac14,\tfrac34,\tfrac18,\dots\) をとり、\(k\) 番目の点で、そこでの値が最も寄り集まっている半分の関数だけを残すことを繰り返します。

淡い曲線が族の元、太い曲線が生き残った関数です。右の図は族の連続度 \(\omega(\delta)=\sup_f\sup_{|x-y|\le\delta}|f(x)-f(y)|\) で、これが0に近づくのはちょうど族が同程度連続のときです。傾きが \(L\) 以下のランダムな関数では \(\omega(\delta)\le L\delta\) で、段を重ねるにつれて生き残りは一様に近づきます。際限なく急になる段差 \(\tanh(n(x-c_n))\) や \(\sin2\pi nx\) では、\(\delta\) をどれほど小さくしても \(\omega\) は2の近くにとどまり、生き残りは選んだ点では一致しても、それ以外の所では離れたままです。""",
 [r"\begin{aligned}&\overline{\mathcal F}\ \text{compact in}\ C[0,1]\\&\quad\iff\sup_{f\in\mathcal F}\|f\|_\infty<\infty\\&\qquad\text{and}\ \lim_{\delta\to0}\omega_{\mathcal F}(\delta)=0\end{aligned}"],
 r"For \(f_n(x)=x^n\) and \(m=2n\), the maximum of \(x^n-x^{2n}\) on \([0,1]\) is at \(x^n=\tfrac12\), where it equals \(\tfrac14\). So \(\|f_n-f_{2n}\|_\infty=\tfrac14\) for every \(n\), and no subsequence is uniformly Cauchy.",
 r"\(f_n(x)=x^n\) と \(m=2n\) では、\([0,1]\) での \(x^n-x^{2n}\) の最大値は \(x^n=\tfrac12\) でとられ、その値は \(\tfrac14\) です。よってすべての \(n\) で \(\|f_n-f_{2n}\|_\infty=\tfrac14\) となり、一様コーシー列になる部分列はありません。",
 r"On a non-compact domain such as \(\mathbb R\), boundedness and equicontinuity are not enough: the translates of one bump are bounded and equicontinuous but escape to infinity. The theorem needs a compact domain, or convergence only on compact subsets.",
 r"\(\mathbb R\) のようなコンパクトでない定義域では、有界性と同程度連続性だけでは足りません。1つの山を平行移動した関数たちは有界で同程度連続ですが、無限遠へ逃げていきます。定理にはコンパクトな定義域、あるいはコンパクト部分集合上だけでの収束が必要です。",
 r'Why do the functions \(\sin(nx)/n\) have a uniformly convergent subsequence?',r'関数 \(\sin(nx)/n\) が一様収束する部分列をもつのはなぜですか？',
 r"They are bounded by 1 and all 1-Lipschitz, hence equicontinuous; in fact the whole sequence converges uniformly to 0.",r"どれも1で抑えられ、すべて1リプシッツなので同程度連続だからです。実際には列全体が0に一様収束します。",
 [['fam','Family','関数族',0,2,1,0,[['Slopes at most L','傾きが L 以下'],['Steep steps','急な段差'],['Fast sines','速い正弦波']]],p('L',r'Slope bound \(L\)',r'傾きの上限 \(L\)',1,8,.5,3),p('depth','Diagonal stages','対角線論法の段数',0,6,1,4)]),
L('fa-riesz','5. Riesz–Markov: functionals on C[0, 1] are measures','5. リース・マルコフの定理：C[0, 1] 上の汎関数は測度',
 r"""A bounded linear functional on a normed space is a continuous linear map to the scalars, and the dual space collects them all. The Riesz–Markov representation theorem identifies the dual of \(C[0,1]\): every positive linear functional \(\ell\) on \(C[0,1]\) is integration against a unique finite Borel measure, \(\ell(f)=\int f\,d\mu\), and \(\|\ell\|=\mu([0,1])\).

Try: Choose a functional, drag the cut point, and shrink \(\varepsilon\) to make the ramp steeper.

Signed functionals correspond to signed measures, with the total variation as norm. This is a different theorem from the Riesz representation in Hilbert space, met in the entry on Hilbert spaces, where every functional is an inner product.

The measure can be recovered from the functional alone. Let \(\varphi_{t,\varepsilon}\) be the continuous ramp that is 1 on \([0,t]\), falls linearly to 0 on \([t,t+\varepsilon]\), and is 0 beyond. Then \(\ell(\varphi_{t,\varepsilon})\) lies between \(\mu([0,t])\) and \(\mu([0,t+\varepsilon])\), and as \(\varepsilon\to0\) it tends to the distribution function \(F(t)=\mu([0,t])\).

Choose a functional: evaluation at the point \(0.6\), integration against the density \(6x(1-x)\), the Cantor measure, or an equal mixture of Lebesgue measure and a point mass at \(0.7\). The left panel shows the measure and the ramp, and the right panel plots \(t\mapsto\ell(\varphi_{t,\varepsilon})\) against the true \(F\). Drag the cut point. Shrink \(\varepsilon\) and the curve closes onto \(F\): a jump for a point mass, a smooth S for a density, and the devil's staircase for the Cantor measure, which has neither a density nor atoms but is still a perfectly good functional.""",
 r"""ノルム空間上の有界線形汎関数はスカラーへの連続線形写像で、それらすべてを集めたものが双対空間です。リース・マルコフの表現定理は \(C[0,1]\) の双対を決定します。\(C[0,1]\) 上の正の線形汎関数 \(\ell\) はどれも、ただ1つの有限ボレル測度による積分 \(\ell(f)=\int f\,d\mu\) で、\(\|\ell\|=\mu([0,1])\) です。

試す：汎関数を選び、切れ目の点をドラッグし、\(\varepsilon\) を小さくして傾斜を急にしてください。

符号付きの汎関数は符号付き測度に対応し、ノルムは全変動です。これはヒルベルト空間の項目で見たヒルベルト空間でのリースの表現定理とは別の定理で、あちらではすべての汎関数が内積でした。

測度は汎関数だけから復元できます。\(\varphi_{t,\varepsilon}\) を、\([0,t]\) で1、\([t,t+\varepsilon]\) で0まで直線的に下がり、その先では0になる連続な傾斜関数とします。すると \(\ell(\varphi_{t,\varepsilon})\) は \(\mu([0,t])\) と \(\mu([0,t+\varepsilon])\) の間にあり、\(\varepsilon\to0\) で分布関数 \(F(t)=\mu([0,t])\) に近づきます。

汎関数を選んでください。点 \(0.6\) での値、密度 \(6x(1-x)\) による積分、カントール測度、ルベーグ測度と \(0.7\) の点質量の等量の混合です。左の図は測度と傾斜関数、右の図は \(t\mapsto\ell(\varphi_{t,\varepsilon})\) を真の \(F\) と比べたものです。切れ目の点をドラッグしてください。\(\varepsilon\) を小さくすると曲線は \(F\) に重なっていきます。点質量では跳び、密度では滑らかなS字、カントール測度では悪魔の階段です。カントール測度は密度も原子ももちませんが、それでも立派な汎関数です。""",
 [('Representation','表現',r"\ell(f)=\int_{[0,1]}f\,d\mu"),
  ('Norm','ノルム',r"\|\ell\|=\mu([0,1])"),
  ('Recovering the measure','測度の復元',r"\mu([0,t])=\lim_{\varepsilon\to0}\ell(\varphi_{t,\varepsilon})")],
 r"For \(\ell(f)=\int_0^1f(x)\,6x(1-x)\,dx\): \(\ell(1)=1\), \(\ell(x)=\tfrac12\) and \(F(t)=3t^2-2t^3\). With \(t=0.5\) and \(\varepsilon=0.1\), \(\ell(\varphi_{t,\varepsilon})\) lies between \(F(0.5)=0.5\) and \(F(0.6)=0.648\).",
 r"\(\ell(f)=\int_0^1f(x)\,6x(1-x)\,dx\) では \(\ell(1)=1\)、\(\ell(x)=\tfrac12\)、\(F(t)=3t^2-2t^3\) です。\(t=0.5\)、\(\varepsilon=0.1\) なら、\(\ell(\varphi_{t,\varepsilon})\) は \(F(0.5)=0.5\) と \(F(0.6)=0.648\) の間にあります。",
 r"\(C[0,1]\) is not reflexive: its dual is the space of measures, whose own dual is strictly larger than \(C[0,1]\). Point evaluations are functionals on \(C[0,1]\) but have no counterpart on \(L^2\), where functions are only defined up to sets of measure zero.",
 r"\(C[0,1]\) は回帰的ではありません。その双対は測度の空間で、さらにその双対は \(C[0,1]\) より真に大きくなります。点での値をとる汎関数は \(C[0,1]\) 上の汎関数ですが、関数が測度0の集合を除いてしか定まらない \(L^2\) 上には対応するものがありません。",
 r'Which measure represents \(\ell(f)=f(0.3)\)?',r'\(\ell(f)=f(0.3)\) を表す測度はどれですか？',
 r"The point mass \(\delta_{0.3}\): \(\int f\,d\delta_{0.3}=f(0.3)\), and its distribution function jumps from 0 to 1 at \(t=0.3\).",r"点質量 \(\delta_{0.3}\) です。\(\int f\,d\delta_{0.3}=f(0.3)\) で、その分布関数は \(t=0.3\) で0から1に跳びます。",
 [['mu','Functional','汎関数',0,3,1,2,[['Point evaluation','点での値'],['Smooth density','滑らかな密度'],['Cantor measure','カントール測度'],['Mixture','混合']]],p('t',r'Cut point \(t\)',r'切れ目の点 \(t\)',0,1,.01,.4),p('eps',r'Ramp width \(\varepsilon\)',r'傾斜の幅 \(\varepsilon\)',.005,.3,.005,.1)]),
L('fa-compact','6. Compactness in infinite dimensions: the unit ball and the Hilbert cube','6. 無限次元のコンパクト性：単位球とヒルベルト立方体',
 r"""In finite dimensions a set is compact exactly when it is closed and bounded (Heine–Borel). In an infinite-dimensional normed space the closed unit ball is never compact, by Riesz's lemma, and the standard example is the orthonormal sequence \(e_k\) in the sequence space \(\ell^2\): every term has norm 1, but \(\|e_j-e_k\|=\sqrt2\) for \(j\ne k\), so no subsequence is Cauchy.

Try: Raise \(k\): after the third term, every point of the orthonormal sequence sits at the origin of the picture.

The 3D view shows only the first three coordinates. There \(e_1,e_2,e_3\) sit on the axes, and every later \(e_k\) projects to the origin: its whole length has escaped into coordinates the picture cannot show.

Compare the Hilbert cube \(H=\{x:|x_n|\le1/n\}\), drawn as the box with sides \(2\), \(1\) and \(\tfrac23\). It is compact because its tails are uniformly small: every \(x\in H\) has \(\sum_{n>N}x_n^2\le\sum_{n>N}1/n^2<1/N\). That makes \(H\) totally bounded, since a finite net in the first \(N\) coordinates comes within \(\varepsilon\) of everything once the tail is below \(\varepsilon^2/2\), and a complete, totally bounded set is compact.

The gold point is the \(k\)th term of the sequence. In the Hilbert cube the sequence is random, and the bold points are a subsequence chosen by the diagonal argument of experiment 4, which converges. The right panel plots the worst tail \(\sup_{x}\sum_{n>N}x_n^2\) against \(N\): constant 1 for the unit ball, tending to 0 for the cube.""",
 r"""有限次元では、集合がコンパクトであるのは閉かつ有界であるときに限ります（ハイネ・ボレル）。無限次元のノルム空間では、リースの補題により閉単位球は決してコンパクトになりません。典型例は数列空間 \(\ell^2\) の正規直交列 \(e_k\) です。どの項もノルム1ですが、\(j\ne k\) なら \(\|e_j-e_k\|=\sqrt2\) なので、コーシー列になる部分列はありません。

試す：\(k\) を大きくしてください。第3項より先では、正規直交列のどの点も図の原点に重なります。

3次元の図は最初の3座標だけを示します。そこでは \(e_1,e_2,e_3\) は軸の上にあり、それ以降の \(e_k\) はすべて原点に射影されます。長さがすべて、図に描けない座標へ逃げてしまったのです。

これをヒルベルト立方体 \(H=\{x:|x_n|\le1/n\}\) と比べましょう。辺が \(2\)、\(1\)、\(\tfrac23\) の箱として描いています。\(H\) は裾が一様に小さいのでコンパクトです。すべての \(x\in H\) で \(\sum_{n>N}x_n^2\le\sum_{n>N}1/n^2<1/N\) です。裾が \(\varepsilon^2/2\) より小さくなれば、最初の \(N\) 座標での有限の網がすべての点の \(\varepsilon\) 以内に来るので、\(H\) は全有界です。完備で全有界な集合はコンパクトです。

金色の点は数列の第 \(k\) 項です。ヒルベルト立方体では数列はランダムで、太い点は実験4の対角線論法で選んだ部分列で、これは収束します。右の図は最悪の裾 \(\sup_{x}\sum_{n>N}x_n^2\) を \(N\) に対して描いたもので、単位球では1のまま、立方体では0に近づきます。""",
 [r"\begin{aligned}&K\subset\ell^2\ \text{compact}\\&\quad\iff K\ \text{closed, bounded and}\\&\qquad\lim_{N\to\infty}\,\sup_{x\in K}\sum_{n>N}|x_n|^2=0\end{aligned}"],
 r"\(\|e_3-e_7\|^2=1+1=2\), so \(\|e_3-e_7\|=\sqrt2\approx1.414\). In the Hilbert cube, by contrast, the tail beyond \(N=10\) is at most \(\sum_{n>10}1/n^2\approx0.0952\), so every point is within \(\sqrt{0.0952}\approx0.31\) of its truncation to the first ten coordinates.",
 r"\(\|e_3-e_7\|^2=1+1=2\) なので \(\|e_3-e_7\|=\sqrt2\approx1.414\) です。これに対してヒルベルト立方体では、\(N=10\) より先の裾は高々 \(\sum_{n>10}1/n^2\approx0.0952\) なので、どの点も最初の10座標への切り捨てから \(\sqrt{0.0952}\approx0.31\) 以内にあります。",
 r"Weak compactness survives: every bounded sequence in a Hilbert space has a weakly convergent subsequence, and \(e_k\rightharpoonup0\). The 3D shadows converging to 0 are a picture of that weak convergence, not of convergence in norm.",
 r"弱コンパクト性は残ります。ヒルベルト空間の有界列はすべて弱収束する部分列をもち、\(e_k\rightharpoonup0\) です。3次元の影が0に収束する様子は、ノルムでの収束ではなく、この弱収束の絵です。",
 r'Why is the closed unit ball of \(\ell^2\) not compact?',r'\(\ell^2\) の閉単位球がコンパクトでないのはなぜですか？',
 r"The sequence \(e_k\) lies in it with all mutual distances equal to \(\sqrt2\), so it has no convergent subsequence.",r"列 \(e_k\) はその中にあり、互いの距離がすべて \(\sqrt2\) なので、収束する部分列をもたないからです。",
 [['set','Set','集合',0,1,1,0,[['Unit ball','単位球'],['Hilbert cube','ヒルベルト立方体']]],p('k',r'Term \(k\) of the sequence',r'数列の項 \(k\)',1,30,1,5),p('N',r'Truncation \(N\)',r'切り捨ての位置 \(N\)',1,20,1,4)])])

add_expansion('plasma-physics','Plasma physics: screening, orbits, and waves','プラズマ物理：遮蔽・軌道・波','Explore Debye screening, charged-particle gyromotion, and a cold-plasma dispersion sketch.','デバイ遮蔽・荷電粒子の旋回運動・冷たいプラズマの分散図を調べます。','physics','Electromagnetism and differential equations','電磁気学と微分方程式','MIT OpenCourseWare · Plasma Physics','https://ocw.mit.edu/courses/22-611j-introduction-to-plasma-physics-i-fall-2002/',[
L('debye','1. Debye screening','1. デバイ遮蔽','Change the Debye length and inspect how a test charge potential decays through a plasma.','デバイ長を変え、試験電荷のポテンシャルがプラズマ中で減衰する様子を見ます。',r'\phi(r)=\phi_0\frac{e^{-r/\lambda_D}}{r}',r'Larger \(\lambda_D\) makes the screened field persist farther from the charge.',r'\(\lambda_D\) が大きいほど遮蔽された場は電荷から遠くまで残ります。','The spherical Coulomb prefactor and the linearized screening model are idealizations.','球対称のクーロン因子と線形化した遮蔽モデルは理想化です。','What sets the screening distance?','遮蔽距離を決めるものは？',r'The Debye length \(\lambda_D\).',r'デバイ長 \(\lambda_D\) です。',[p('length',r'Debye length \(\lambda_D\)',r'デバイ長 \(\lambda_D\)',.2,2,.05,.8),p('charge',r'Source amplitude \(\phi_0\)',r'源の振幅 \(\phi_0\)',.5,2,.1,1)]) ,
L('cyclotron','2. Cyclotron motion','2. サイクロトロン運動','Change the signed charge-to-mass ratio and watch the planar orbit reverse its sense of rotation.','電荷質量比の符号と大きさを変え、平面軌道の回転方向が反転する様子を見ます。',r'\omega_c=\frac{qB}{m},\qquad r_L=\frac{v_\perp}{|\omega_c|}','The orbit radius shrinks as the magnetic field or charge-to-mass magnitude grows.','磁場または電荷質量比の絶対値が増えると軌道半径は小さくなります。','The animation is a uniform-field, nonrelativistic slice with no collisions.','アニメーションは衝突のない一様磁場中の非相対論的な断面です。','What reverses when q changes sign?','qの符号を変えると何が反転しますか？','The direction of gyromotion, while the radius uses |q|.','旋回方向が反転し、半径は|q|を使います。',[p('ratio',r'Charge-to-mass ratio \(q/m\)',r'電荷質量比 \(q/m\)',-2,2,.05,1),p('speed',r'Perpendicular speed \(v_\perp\)',r'垂直速度 \(v_\perp\)',.2,2,.05,1)]),
L('dispersion','3. Plasma-wave dispersion','3. プラズマ波の分散','Compare the electromagnetic branch with the plasma-frequency cutoff in a compact dispersion diagram.','電磁波分枝とプラズマ周波数カットオフを簡潔な分散図で比較します。',r'\omega^2=\omega_p^2+c^2k^2',r'Below \(\omega_p\), an electromagnetic wave cannot propagate in this cold, unmagnetized model.',r'\(\omega_p\) 未満では、この冷たい非磁化モデルの電磁波は伝播できません。','Temperature, collisions, and a magnetic field add branches omitted from this teaching sketch.','温度・衝突・磁場が加わると、この教育用スケッチにはない分枝が現れます。',r'What happens at \(k=0\)?',r'\(k=0\)では何が起こりますか？',r'The branch begins at the plasma frequency \(\omega_p\).',r'分枝はプラズマ周波数 \(\omega_p\) から始まります。',[p('frequency',r'Plasma frequency \(\omega_p\)',r'プラズマ周波数 \(\omega_p\)',.2,2,.05,1),p('speed',r'Wave speed \(c\)',r'波の速さ \(c\)',.5,2,.05,1)])])

# Pages elsewhere on the site where a topic is seen at work (route, English title, Japanese title); rendered as an 'In practice' block.
seealso_reading={'probability-inference', 'partial-differential-equations', 'measure-theory'}
extra_seealso={'measure-theory': [('/lebesgue-integration/', 'Lebesgue integration, from measure to calculation', 'ルベーグ積分：測度から計算まで', '/ja/lebesgue-integration/'), ('/lebesgue-integration/lab.html', 'Lebesgue integration lab: build area from level sets', 'ルベーグ積分実験室：レベル集合から面積を構築する', '/ja/lebesgue-integration/lab.html'), ('/lebesgue-vs-riemann/', 'Lebesgue versus Riemann integration', 'ルベーグ積分とリーマン積分', '/ja/lebesgue-vs-riemann/')], 'probability-inference': [('/gamma-beta/', 'Gamma and Beta: an integral laboratory', 'ガンマとベータ：積分実験室', '/ja/gamma-beta/')], 'partial-differential-equations': [('/laurent-bessel-lab/', 'Laurent series and Bessel functions: a visual math lab', 'ローラン級数とベッセル関数：視覚的な数学実験室', '/laurent-bessel-lab/')], 'optimization': [('/linear-programming/', 'Linear programming and network flows: simplex, duality and max-flow min-cut', '線形計画法とネットワークフロー：単体法、双対性、最大流最小カット', '/ja/linear-programming/')]}
# Sources are paired with the experiment they support.
extra_sources={
 'cat-adjunctions': ('Tom Leinster · Basic Category Theory (Cambridge, 2014)', 'https://arxiv.org/pdf/1612.09375'),
 'cancellation':('David Goldberg · Floating-Point Arithmetic','https://docs.oracle.com/cd/E19957-01/806-3568/ncg_goldberg.html'),
 'interpolation':('Chebfun · Approximation Theory, §4.7','https://www.chebfun.org/docs/guide/guide04.html'),
 'clt':('Brown University · Probability Distributions','https://seeing-theory.brown.edu/probability-distributions/'),
 'conditional':('Brown University · Seeing Theory','https://seeing-theory.brown.edu/')}
exec((ROOT/'math-labs/batch-six.py').read_text())
# Scheduled additions: one file per topic, applied in filename order (see WEEKLY.md).
for _f in sorted((ROOT/'math-labs/additions').glob('*.py')): exec(_f.read_text())
for t in D:
 for l in t['labs']:
  l['source'],l['url']=extra_sources.get(l['id'],(t['source'],t['url']))
# Content patches (math-labs/content-patches/<slug>.json) override lab fields so a rebuild keeps them in step with topics/<slug>.js.
for _pf in sorted((ROOT/'math-labs/content-patches').glob('*.json')) if (ROOT/'math-labs/content-patches').exists() else []:
 _patch=json.loads(_pf.read_text());_t=next(x for x in D if x['slug']==_pf.stem)
 for _id,_ch in _patch.items():
  _l=next(x for x in _t['labs'] if x['id']==_id)
  for _k,_v in _ch.items():
   if _k not in ('title','body','formula','example','caution','question','answer','params'):raise SystemExit(f'{_pf.name}: {_id}: unknown field {_k}')
   _l[_k]=_v
(ROOT/'math-labs/content.json').write_text(json.dumps(D,ensure_ascii=False,indent=2)+'\n')
spec=importlib.util.spec_from_file_location('shell',ROOT/'tools/site-shell.py');shell=importlib.util.module_from_spec(spec);spec.loader.exec_module(shell)
# ---------- entry template helpers ----------
import re
# The hub's list gives each entry's one-sentence description (the page lede) and its subject group.
HUB=json.loads((ROOT/'tools/math-encyclopedia.json').read_text())
HUB_BY={e['route'].strip('/'):e for e in HUB}
_hs=importlib.util.spec_from_file_location('hub',ROOT/'tools/build-math-hub.py');_hub=importlib.util.module_from_spec(_hs);_hs.loader.exec_module(_hub)
GROUP_NAMES={g:(en,j) for g,en,j in _hub.GROUPS}
_graph_src=(ROOT/'math-labs/graph.js').read_text()
def _graph(name):
 m=re.search(r'const '+name+r'\s*=\s*\{(.*?)\n\s*\};',_graph_src,re.S);out={}
 for k,v in re.findall(r"'([a-z0-9-]+)'\s*:\s*\[([^\]]*)\]",m[1] if m else ''):out[k]=re.findall(r"'([a-z0-9-]+)'",v)
 return out
PREREQ_G,CROSS_G=_graph('PREREQ'),_graph('CROSS')
NUMBERED=re.compile(r'^\s*\d+\s*[.)．]\s*')
def lede_of(t,lang):
 h=HUB_BY.get(t['slug'])
 if h:return h['description_ja' if lang else 'description']
 return re.split(r'(?<=[.。])\s',t['description'][lang],maxsplit=1)[0]
def head_of(title,lang):return re.split('[：]' if lang else '[:]',title)[0].strip()
PLAIN_TEX={r'\mathbb Z':'ℤ',r'\mathbb Q':'ℚ',r'\mathbb F':'𝔽',r'\Theta':'Θ',r'\beta':'β',r'\gamma':'γ',r'\chi':'χ',r'\neq':'≠',r'\sum':'∑ '}
def plain_math(s):
 # "Before you begin" and the contents list are plain text (math-notation.js skips them): write \( \) there as symbols.
 def one(m):
  x=m[1]
  for k,v in PLAIN_TEX.items():x=x.replace(k,v)
  x=re.sub(r'\^(\d)',lambda d:'⁰¹²³⁴⁵⁶⁷⁸⁹'[int(d[1])],x);x=re.sub(r'_(\d)',lambda d:'₀₁₂₃₄₅₆₇₈₉'[int(d[1])],x)
  x=re.sub(r'\s*([-+=≠])\s*',lambda o:f" {'−' if o[1]=='-' else o[1]} ",x).replace(',',', ')
  if re.search(r'[\\^_{}]',x):raise SystemExit(f'no plain form for {m[0]} in: {s}')
  return x
 return re.sub(r'\\\((.+?)\\\)',one,s)
def prereq_html(t,lang,prefix):
 # Link a prerequisite to its encyclopedia entry when its wording names that entry, or the graph lists it.
 text=html.escape(plain_math(t['prerequisite'][lang]));done=set()
 named={head_of(e['title_ja' if lang else 'title'],lang):e for e in HUB if e['route'].strip('/')!=t['slug']}
 listed={s for s in PREREQ_G.get(t['slug'],[])}
 for name,e in sorted(named.items(),key=lambda kv:-len(kv[0])):
  if len(name)<3 or e['route'] in done:continue
  pat=re.compile(('' if lang else r'(?<![\w>])')+re.escape(html.escape(name))+('' if lang else r'(?![\w<])'),0 if lang else re.I)
  piece_match=any(p.strip().lower()==name.lower() for p in re.split(r',|;|、|・|と| and ',t['prerequisite'][lang]))
  if (piece_match or e['route'].strip('/') in listed) and pat.search(text):
   text=pat.sub(lambda m:f'<a href="{e["route_ja"] if lang else e["route"]}">{m[0]}</a>',text,count=1);done.add(e['route'])
 return text
def related_for(t):
 s=t['slug'];me=HUB_BY.get(s);grp=me['group'] if me else t['group']
 linked=set(PREREQ_G.get(s,[]))|set(CROSS_G.get(s,[]))|{k for k,v in PREREQ_G.items() if s in v}|{k for k,v in CROSS_G.items() if s in v}
 others=[e for e in HUB if e['route'].strip('/')!=s]
 same=[e for e in others if e['group']==grp]
 order=[e for e in same if e['route'].strip('/') in linked]+[e for e in others if e['route'].strip('/') in linked and e['group']!=grp]+[e for e in same if e['route'].strip('/') not in linked]
 return order[:8]
for t in D:
 for lang in [0,1]:
  ja=lang==1; prefix='/ja' if ja else '';route=prefix+'/'+t['slug']+'/';alt=('' if ja else '/ja')+'/'+t['slug']+'/'
  esc=html.escape; nav,foot=None,None
  # Shared shell applied separately after generation.
  sections=[]
  for l in t['labs']:sections.append(experiment_html(l,lang,len(sections)+1))
  # Contents: a numbered list of plain links (the number sits outside the link); a rail on wide screens.
  toc=''.join(f'<li><a href="#{l["id"]}">{esc(plain_math(NUMBERED.sub("",l["title"][lang])))}</a></li>' for l in t['labs'])
  method=('予想してから操作し、各実験の練習問題で理解を確かめてください。練習問題は三つの難易度で毎回新しく生成されます。グラフは数式の図示であり、証明ではありません。' if ja else 'Predict, manipulate, then test yourself: every experiment ends with practice questions that are generated fresh at three levels. Graphs illustrate the mathematics; they do not replace a proof.')
  toc_html=f'<nav class="lesson-toc" data-spy aria-labelledby="toc-h"><p class="label" id="toc-h">{"この項目の内容" if ja else "In this entry"}</p><ol>{toc}</ol><p class="method">{method}</p></nav>'
  lede=lede_of(t,lang);full=t['description'][lang]
  same=lambda a,b:re.sub(r'\W','',a)==re.sub(r'\W','',b)
  overview=''.join(f'<p>{esc(p.strip())}</p>' for p in re.split(r'\n\s*\n',full) if p.strip()) if not same(full,lede) else ''
  overview_html=f'<section class="overview" aria-label="{"概要" if ja else "Overview"}">{overview}</section>' if overview else ''
  hub=HUB_BY.get(t['slug']);grp=hub['group'] if hub else t['group']
  gname=GROUP_NAMES.get(grp,(grp,grp))[1 if ja else 0]
  label_html=f'<p class="page-label"><a href="{prefix}/math-encyclopedia/#{grp}">{esc(gname)}</a></p>'
  n=len(t['labs'])
  meta=(f'<p class="meta-row"><span>実験 {n} 件</span><span>三段階の練習問題</span><a href="{alt}" hreflang="en" lang="en">English</a></p>' if ja else f'<p class="meta-row"><span>{n} experiments</span><span>Practice at three levels</span><a href="{alt}" hreflang="ja" lang="ja">日本語</a></p>')
  prereq=f'<aside class="prereq"><p class="label">{"前提知識" if ja else "Before you begin"}</p><p>{prereq_html(t,lang,prefix)}</p></aside>'
  rel=''.join(f'<li><a href="{(e["route_ja"] if ja else e["route"])}"><span class="t">{esc(e["title_ja" if ja else "title"])}</span><span class="d">{esc(e["description_ja" if ja else "description"])}</span></a></li>' for e in related_for(t))
  peers=[e for e in HUB if e['group']==grp];at=next((i for i,e in enumerate(peers) if e['route'].strip('/')==t['slug']),None)
  turn=''
  if at is not None:
   cell=lambda e,cls,word:f'<a class="{cls}" rel="{cls}" href="{(e["route_ja"] if ja else e["route"])}"><span class="w">{word}</span><span class="t">{esc(head_of(e["title_ja" if ja else "title"],lang))}</span></a>'
   turn='<nav class="turn" aria-label="'+('同じ分野の前後の項目' if ja else 'Entries in the same subject')+'">'+(cell(peers[at-1],'prev','前の項目' if ja else 'Previous') if at else '<span></span>')+(cell(peers[at+1],'next','次の項目' if ja else 'Next') if at+1<len(peers) else '<span></span>')+f'<a class="up" href="{prefix}/math-encyclopedia/#{grp}">'+(f'「{esc(gname)}」のすべての項目' if ja else f'All entries in {esc(gname)}')+'</a></nav>'
  related=f'<ul class="related">{rel}</ul>{turn}<p class="all-entries"><a href="{prefix}/math-encyclopedia/">{"百科事典のすべての項目" if ja else "All encyclopedia entries"}</a></p>'
  rd=t['slug'] in seealso_reading
  seealso=(f'<section class="connections in-practice"><h2>{("あわせて読む" if ja else "Further reading") if rd else ("実物で見る" if ja else "In practice")}</h2><p>{("同じ考え方を一歩ずつ組み立てる、このサイトの長めの解説です。" if ja else "Longer guides on this site that build the same ideas step by step.") if rd else ("この分野の数学と物理が働いている様子を、実物を分解した解説で見られます。" if ja else "Where this mathematics and physics is at work, in explainers that take the real thing apart.")}</p><div class="lesson-nav">'+''.join(f'<a href="{(rj[0] if ja and rj else prefix+r)}">{esc(tj if ja else te)}</a>' for r,te,tj,*rj in extra_seealso[t['slug']])+'</div></section>') if t['slug'] in extra_seealso else ''
  page=f'''<!doctype html><html lang="{'ja' if ja else 'en'}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>{esc(t['title'][lang])} · Isegoria</title><meta name="description" content="{esc(t['description'][lang])}"><link rel="canonical" href="https://theisegoria.github.io{route}"><link rel="alternate" hreflang="en" href="https://theisegoria.github.io/{t['slug']}/"><link rel="alternate" hreflang="ja" href="https://theisegoria.github.io/ja/{t['slug']}/"><link rel="alternate" hreflang="x-default" href="https://theisegoria.github.io/{t['slug']}/"><script src="/assets/lang.js"></script><link rel="icon" href="/assets/favicon.svg"><link rel="stylesheet" href="/assets/isegoria.css?v={SITE_CSS_V}"><link rel="stylesheet" href="/analysis-atlas/vendor/katex.min.css"><link rel="stylesheet" href="/math-labs/labs.css?v={ASSET_V["labs.css"]}"><script type="importmap">{{"imports":{{"three":"/vendor/three/r186/build/three.webgpu.js","three/webgpu":"/vendor/three/r186/build/three.webgpu.js","three/tsl":"/vendor/three/r186/build/three.tsl.js","three/addons/":"/vendor/three/r186/examples-jsm/"}}}}</script><script defer src="/analysis-atlas/vendor/katex.min.js"></script><script defer src="/math-labs/experience.js?v={ASSET_V["experience.js"]}"></script><script defer src="/assets/math-notation.js?v=20261223b"></script><script defer src="/math-labs/practice.js?v={ASSET_V["practice.js"]}"></script><script defer src="/math-labs/app.js?v={ASSET_V["app.js"]}"></script></head><body data-topic="{t['slug']}" data-v="{topic_v(t['slug'])}"><main class="math-wrap"><header class="lesson-intro">{label_html}<h1>{esc(t['title'][lang])}</h1><p class="lede">{esc(lede)}</p>{meta}</header>{prereq}{overview_html}{toc_html}{''.join(sections)}{seealso}<section class="connections"><h2>{'次に読む' if ja else 'Continue exploring'}</h2>{related}</section></main><noscript>{'対話実験にはJavaScriptが必要です。本文と計算例はそのまま読めます。' if ja else 'Enable JavaScript for the experiments. Explanations and worked examples remain readable.'}</noscript></body></html>'''
  path=ROOT/route.strip('/')/'index.html';path.parent.mkdir(parents=True,exist_ok=True);path.write_text(page)
print(f'Generated {len(D)*2} pages and {sum(len(t["labs"]) for t in D)} experiments')
