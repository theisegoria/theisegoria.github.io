# Addition by hand: ruled surfaces (exec'd by build.py). All three labs are 3D.
add_expansion('ruled-surfaces','Ruled surfaces: curved shapes made of straight lines','線織面：まっすぐな線でできた曲面',r"""Hold a straight stick and move it through the air. The surface it sweeps out is called a ruled surface: through every one of its points passes a straight line that lies entirely in the surface. Cylinders and cones are ruled, and so are a spiral staircase, a saddle-shaped roof and the waisted cooling tower of a power station.

Any such surface can be written as \(X(u,v)=\alpha(u)+v\,\delta(u)\): a curve \(\alpha\) along which the stick is carried, and a direction \(\delta\) in which it points. The straight lines are the rulings. Along a ruling the surface does not bend at all, and that one fact fixes the sign of its curvature: the Gaussian curvature of a ruled surface is never positive.

There are two kinds. On some, the tangent plane stays the same all along each ruling. Then \(K=0\), and the surface can be unrolled onto a table without stretching or tearing. These are the developable surfaces, the ones that can be made from paper or sheet metal: cylinders, cones, and the surfaces swept by the tangent lines of a curve in space. On all the others the tangent plane turns as you walk along a ruling, \(K\) is negative, and no flat sheet will fit.

Builders like both kinds. A developable surface can be cut from flat stock. The other kind can be framed with straight beams, even though the surface curves in two directions. In 1896 Vladimir Shukhov covered this idea in steel with a water tower whose waist is made of straight rods.

The experiments twist two rings joined by strings, unroll three sheets of paper, and carry a flat plate along a beam of a saddle roof.""",r"""まっすぐな棒を持って空中で動かします。棒が通った跡の面を線織面といいます。面のどの点にも、面の中にすっかり含まれる直線が通っています。円柱と円錐は線織面で、らせん階段、鞍形の屋根、発電所のくびれた冷却塔もそうです。

このような曲面はどれも \(X(u,v)=\alpha(u)+v\,\delta(u)\) と書けます。\(\alpha\) は棒を運ぶ曲線、\(\delta\) は棒の向きです。まっすぐな線を母線といいます。母線に沿って曲面はまったく曲がらず、この 1 つの事実だけで曲率の符号が決まります。線織面のガウス曲率は決して正になりません。

線織面には 2 種類あります。一方では、各母線に沿って接平面がずっと同じです。このとき \(K=0\) で、伸ばしたり裂いたりせずに机の上へ広げられます。これが可展面で、紙や板金で作れる曲面です。円柱、円錐、そして空間曲線の接線が描く曲面がこれにあたります。もう一方では、母線に沿って進むと接平面が回り、\(K\) は負で、平らな紙はぴったり合いません。

建築ではどちらも役に立ちます。可展面は平らな材料から切り出せます。もう一方は、2 つの方向に曲がった面でありながら、まっすぐな梁で骨組みを作れます。1896 年にウラジーミル・シューホフは、まっすぐな鋼の棒だけでくびれた形の給水塔を建てました。

ここでの実験では、ひもでつないだ 2 つの輪をねじり、3 種類の紙を広げ、鞍形の屋根の梁に沿って平らな板を動かします。""",'geometry','Curves and surfaces in space: tangent planes, first and second fundamental forms, Gaussian curvature; quadric surfaces','空間内の曲線と曲面（接平面、第一・第二基本形式、ガウス曲率）、二次曲面','T. Shifrin · Differential Geometry: A First Course in Curves and Surfaces, section 2.1','https://www.math.uga.edu/sites/default/files/inline-files/ShifrinDiffGeo.pdf',[
L('rs-hyperboloid','1. Twist two rings and straight strings become a waist','1. 輪をねじると、まっすぐなひもがくびれを作る',
 r"""Join two equal rings by upright strings and you have a cylinder. Turn the upper ring and every string leans over. Each one is still perfectly straight, yet together they now outline a surface with a narrow waist.

Try: Press Twist it, or drag the gold knob, then switch the strings to both sets.

Follow one string. Its ends lie on circles of radius \(1\) and it turns through the angle \(\tau\) on its way up. Its middle is the midpoint of two points of the circle that are \(\tau\) apart, seen from above, so it lies at distance \(\cos\tfrac\tau2\) from the axis. That is the waist. At height \(z\) the string has moved sideways from there by \(2z\sin(\tau/2)/H\), at a right angle to the radius, so by Pythagoras its distance \(\rho\) from the axis satisfies \(\rho^2=a^2+(2z\sin\tfrac\tau2/H)^2\).

That is the equation of a hyperbola turned round the axis: the hyperboloid of one sheet. The angle of the string does not appear in \(\rho\), only its square does, so strings leaning the other way lie in the same surface. Through every point pass two straight lines, one from each set.

The two sets brace each other. A lattice of straight rods along both is stiff, which is what Shukhov used in his towers. The same surface carries motion between two shafts that do not meet: two such hyperboloids can roll on each other, touching along a common straight line.""",
 r"""同じ大きさの輪 2 つを縦のひもでつなぐと円柱になります。上の輪を回すと、どのひもも傾きます。1 本 1 本はまっすぐなままなのに、全体では細いくびれのある曲面が現れます。

試す：「ねじる」を押すか金色のつまみをドラッグし、次にひもを両方の組に切り替えてください。

1 本のひもを追ってみます。両端は半径 \(1\) の円の上にあり、上へ行くまでに角 \(\tau\) だけ回ります。ひもの中央は、上から見て \(\tau\) だけ離れた円周上の 2 点の中点なので、軸からの距離は \(\cos\tfrac\tau2\) です。これがくびれの半径です。高さ \(z\) では、ひもはそこから半径に直角な向きへ \(2z\sin(\tau/2)/H\) だけ横に動いています。したがって軸からの距離 \(\rho\) は、三平方の定理により \(\rho^2=a^2+(2z\sin\tfrac\tau2/H)^2\) を満たします。

これは双曲線を軸のまわりに回した曲面、一葉双曲面の方程式です。\(\rho\) にはひもの傾きの 2 乗だけが現れるので、逆向きに傾いたひもも同じ曲面の上にあります。どの点にも、それぞれの組から 1 本ずつ、2 本の直線が通ります。

2 つの組は互いに支え合います。両方に沿ってまっすぐな棒を格子に組むと丈夫になり、シューホフの塔はこれを使っています。また、交わらない 2 本の軸の間で回転を伝えるときにも同じ曲面が現れます。2 つの双曲面は、共通の直線に沿って接しながら転がり合うことができます。""",
 [('Waist and shape','くびれと形',r"\begin{aligned}a&=\cos\tfrac\tau2\\c&=\frac H{2\tan(\tau/2)}\end{aligned}"),
  ('The surface','曲面',r"\frac{x^2+y^2}{a^2}-\frac{z^2}{c^2}=1"),
  ('Length of a string','ひもの長さ',r"\ell=\sqrt{H^2+4\sin^2\tfrac\tau2}"),
  ('Volume between the rings','輪の間の体積',r"V=\frac{\pi H}3\,(2a^2+1)"),
  ('Gaussian curvature','ガウス曲率',r"K=\frac{-c^2}{\bigl(c^2+(1+a^2/c^2)\,z^2\bigr)^2}")],
 r"Take \(H=2\) and \(\tau=100^\circ\). The waist is \(a=\cos50^\circ=0.6428\) and \(c=1/\tan50^\circ=0.8391\). Check the ring at \(z=1\): \(a^2(1+1/c^2)=0.4132\cdot2.4203=1.0000\), as it must be. A string is \(\sqrt{4+4\cdot0.5868}=2.519\) long, against \(2\) before the twist, so the strings have to stretch or the rings have to come closer.",
 r"\(H=2\)、\(\tau=100^\circ\) とします。くびれは \(a=\cos50^\circ=0.6428\)、\(c=1/\tan50^\circ=0.8391\) です。\(z=1\) の輪で確かめると \(a^2(1+1/c^2)=0.4132\cdot2.4203=1.0000\) で、たしかに半径 \(1\) になります。ひもの長さは \(\sqrt{4+4\cdot0.5868}=2.519\) で、ねじる前は \(2\) でした。ひもが伸びるか、輪が近づくかしなければなりません。",
 r"The strings here are elastic and the rings are held at a fixed distance. With strings that cannot stretch, the upper ring would come down as it turns, by \(H\to\sqrt{\ell^2-4\sin^2(\tau/2)}\). The waist radius \(\cos(\tau/2)\) is the same in both cases, but \(c\) is not. Cooling towers follow a hyperboloid only closely; engineers adjust the profile.",
 r"ここではひもに伸びるゴムを使い、輪の間隔を固定しています。伸びないひもなら、上の輪は回るにつれて \(H\to\sqrt{\ell^2-4\sin^2(\tau/2)}\) のように下がります。くびれの半径 \(\cos(\tau/2)\) はどちらでも同じですが、\(c\) は変わります。冷却塔の形は双曲面に近いだけで、設計ではさらに調整されます。",
 'Why do strings leaning to the left lie in the same surface as strings leaning to the right?','左に傾いたひもと右に傾いたひもが同じ曲面の上にあるのはなぜですか？',
 r"The distance from the axis at height \(z\) depends only on the square of the sideways shift, so both sets give the same circle at every height.",
 r"高さ \(z\) での軸からの距離は横へのずれの 2 乗だけで決まるので、どちらの組もすべての高さで同じ円を描くからです。",
 [p('tau',r'Twist \(\tau\) (°)',r'ねじれ角 \(\tau\)（°）',0,180,1,100),p('H',r'Distance between the rings \(H\)',r'輪の間隔 \(H\)',.8,3,.05,2),p('n','Strings in a set','1 組のひもの数',12,60,2,36),['fam','Strings','ひも',0,2,1,0,[['one set','1 組'],['the other','もう 1 組'],['both','両方']]]]),
L('rs-developable','2. The ones you can make from paper','2. 紙で作れる曲面',
 r"""A sheet of paper can be bent but not stretched. Whatever shape it takes, each point lies on a straight line of the sheet that has stayed straight, and along that line the tangent plane is the same everywhere. Such surfaces are called developable.

Try: Press Unroll it for each of the three sheets and watch the length of the orange line, which is measured on the bent sheet at every step.

The first two sheets are familiar. A rectangle becomes a cylinder. A sector of a circle becomes a cone, and if the cone has slant length \(s\) and base radius \(r\), the angle of the sector must be \(360^\circ\,r/s\), since its arc has to wrap round the base circle.

The third is the general case. Take any curve in space and draw all its tangent lines. They fill a surface with the curve as a sharp edge. With \(u\) the length along the curve and \(v\) the distance along the tangent, \(X=\alpha(u)+v\,\alpha^\prime(u)\), and the lengths on this surface contain the curvature \(\kappa\) of the curve but not its torsion.

So change the torsion and keep the curvature, and nothing on the sheet is stretched. A helix with \(\kappa=1.25\) can be flattened into an arc of a circle of the same curvature, of radius \(0.8\), and the sheet of its tangents flattens with it. That is what the slider does. Apart from planes, every small piece of a smooth developable surface, away from special lines, is one of these three: cylinder, cone or tangent surface.""",
 r"""紙は曲げられますが、伸ばすことはできません。どんな形に曲げても、紙の各点はまっすぐなまま残った線の上にあり、その線に沿って接平面はずっと同じです。このような曲面を可展面といいます。

試す：3 種類の紙それぞれで「広げる」を押し、曲げた紙の上で毎回測っているオレンジの線の長さに注目してください。

最初の 2 つはおなじみです。長方形は円柱になります。扇形は円錐になり、母線の長さが \(s\)、底面の半径が \(r\) なら、扇形の弧が底面の円をちょうど一周するので、中心角は \(360^\circ\,r/s\) です。

3 つ目が一般の場合です。空間の曲線をとり、その接線をすべて引きます。接線は、曲線を鋭い縁とする曲面を埋めつくします。\(u\) を曲線に沿った長さ、\(v\) を接線に沿った距離として \(X=\alpha(u)+v\,\alpha^\prime(u)\) と書くと、この曲面上の長さには曲線の曲率 \(\kappa\) は現れますが、捩率は現れません。

したがって曲率を保ったまま捩率を変えれば、紙はどこも伸び縮みしません。\(\kappa=1.25\) のらせんは、同じ曲率をもつ半径 \(0.8\) の円弧に平らにでき、接線の描く面も一緒に平らになります。スライダーはこれを行っています。平面を別にすれば、滑らかな可展面の小さな部分は、特別な線を除いて、円柱、円錐、接線曲面の 3 つのどれかです。""",
 [('Tangent surface','接線曲面',r"X(u,v)=\alpha(u)+v\,\alpha^\prime(u)"),
  ('Its lengths, free of torsion','長さ（捩率を含まない）',r"\begin{aligned}ds^2&=(1+\kappa^2v^2)\,du^2\\&\quad{}+2\,du\,dv+dv^2\end{aligned}"),
  ('Curvature of a helix','らせんの曲率',r"\kappa=\frac r{r^2+h^2}"),
  ('Angle of the sector of a cone','円錐の展開図の中心角',r"\Phi=360^\circ\cdot\frac rs"),
  ('Developable','可展面の条件',r"\det(\alpha^\prime,\delta,\delta^\prime)=0\iff K=0")],
 r"The helix here has radius \(r=0.64\) and climbs \(h=0.32\) per radian, so \(\kappa=0.64/(0.4096+0.1024)=1.25\). One turn is \(2\pi\sqrt{r^2+h^2}=4.496\) long. Laid flat it becomes an arc of radius \(0.8\) and angle \(4.496/0.8=5.620\) radians, which is \(322^\circ\). The gap of \(38^\circ\) is what the climb used up.",
 r"このらせんは半径 \(r=0.64\)、1 ラジアンあたりの上りが \(h=0.32\) なので、\(\kappa=0.64/(0.4096+0.1024)=1.25\) です。一巻きの長さは \(2\pi\sqrt{r^2+h^2}=4.496\) です。平らにすると半径 \(0.8\)、中心角 \(4.496/0.8=5.620\) ラジアン、つまり \(322^\circ\) の円弧になります。足りない \(38^\circ\) は、上るために使われた分です。",
 r"Ruled does not mean developable. The surface of the first experiment and the roof of the third are made of straight lines, yet neither can be flattened. The test is whether the tangent plane stays put along each line. Real paper also has thickness and creases near the sharp edge, where the bending \(\tau/(\kappa v)\) grows without bound.",
 r"線織面なら可展面というわけではありません。1 番目の実験の曲面も 3 番目の屋根もまっすぐな線でできていますが、どちらも平らにはできません。見分け方は、各直線に沿って接平面が変わらないかどうかです。また本物の紙には厚みがあり、曲がり \(\tau/(\kappa v)\) が限りなく強くなる鋭い縁の近くでは折れてしまいます。",
 'Why can the helix be flattened without stretching the sheet of its tangent lines?','らせんを平らにしても、接線の描く面が伸び縮みしないのはなぜですか？',
 r"The metric of the tangent surface contains only the curvature \(\kappa\) of the curve. Letting the torsion go to zero at constant \(\kappa\) changes no length.",
 r"接線曲面の計量には曲線の曲率 \(\kappa\) しか含まれません。\(\kappa\) を一定にして捩率を \(0\) にしても、長さは何も変わらないからです。",
 [['kind','Sheet','紙',0,2,1,2,[['Cylinder','円柱'],['Cone','円錐'],['Tangents of a helix','らせんの接線']]],p('s','Unrolled (0 rolled, 1 flat)','広げた割合（0 は丸めた状態、1 は平ら）',0,1,.01,0),p('a','Point: which line','点の位置：どの線か',.02,.98,.01,.76),p('b','Point: place along the line','点の位置：線のどこか',.04,1,.01,.6)]),
L('rs-saddle','3. A saddle roof from straight beams','3. まっすぐな梁で作る鞍形の屋根',
 r"""Raise two opposite corners of a square roof and lower the other two. The surface \(z=hxy\) that joins them curves up along one diagonal and down along the other. Yet if you hold \(x\) fixed, \(z\) is proportional to \(y\): a straight line. Hold \(y\) fixed and the same is true.

Try: Slide the steel plate along the gold beam and read its angle, then raise the corner and do it again.

So the roof can be framed with two sets of straight beams. The surface is the hyperbolic paraboloid, and the sets of lines are its two families of rulings. Félix Candela built restaurants and churches in Mexico from thin concrete shells of this shape, cast on forms of straight boards.

Now walk along one beam. The tangent plane contains the beam all the way, but it swings round it. At the middle of the beam it contains the direction of the other beams there, and after a distance \(s\) it has turned by the angle \(\varphi\) with \(\tan\varphi=s/p\). The length \(p\) says how lazily it turns: at \(s=p\) it has done exactly \(45^\circ\), and along the whole infinite line it would do \(180^\circ\).

Michel Chasles found in the 1830s that this law holds on every ruled surface that is not developable, with some \(p\) for each ruling. The curvature follows from it: \(K=-p^2/(p^2+s^2)^2\). It is strongest where the plane turns fastest, and it fades but never reaches zero.""",
 r"""正方形の屋根の向かい合う 2 つの角を上げ、残りの 2 つを下げます。これらをつなぐ曲面 \(z=hxy\) は、一方の対角線に沿って上へ、もう一方に沿って下へ曲がっています。ところが \(x\) を固定すると \(z\) は \(y\) に比例するので、直線です。\(y\) を固定しても同じです。

試す：鋼の板を金色の梁に沿って滑らせて角度を読み、次に角を上げてもう一度試してください。

したがって、この屋根は 2 組のまっすぐな梁で骨組みを作れます。この曲面が双曲放物面で、2 組の直線がその 2 つの母線族です。フェリックス・キャンデラは、まっすぐな板で組んだ型枠にコンクリートを打ち、この形の薄い殻でメキシコにレストランや教会を建てました。

では 1 本の梁に沿って歩いてみます。接平面はどこでもこの梁を含みますが、梁のまわりに回っていきます。梁の中央では、そこを通るもう一方の梁の向きを含みます。そこから距離 \(s\) だけ進むと、\(\tan\varphi=s/p\) で決まる角 \(\varphi\) だけ回っています。長さ \(p\) は回り方のゆるやかさを表します。\(s=p\) でちょうど \(45^\circ\)、限りなく長い直線全体では \(180^\circ\) 回ります。

1830 年代にミシェル・シャールは、可展面でないどの線織面でも、母線ごとに決まる \(p\) についてこの法則が成り立つことを見つけました。曲率もここから \(K=-p^2/(p^2+s^2)^2\) と決まります。接平面が最も速く回るところで最も強く、遠ざかると弱まりますが、決して \(0\) にはなりません。""",
 [('The roof','屋根',r"z=h\,x\,y"),
  ('Twist length of the beam \\(x=x_0\\)','梁 \\(x=x_0\\) のねじれの長さ',r"p=\frac1h+h\,x_0^2"),
  ('Turn of the tangent plane','接平面の回転',r"\tan\varphi=\frac sp"),
  ('Curvature along the beam','梁に沿った曲率',r"K=-\frac{p^2}{(p^2+s^2)^2}"),
  ('The same at a point','点での値',r"K=-\frac{h^2}{\bigl(1+h^2(x^2+y^2)\bigr)^2}")],
 r"With \(h=0.8\) and the beam \(x_0=0.3\), \(p=1.25+0.8\cdot0.09=1.322\). The point \(y=0.5\) lies \(s=0.5\sqrt{1+0.24^2}=0.5142\) along the beam. The plate has turned by \(\arctan(0.5142/1.322)=21.25^\circ\), and \(K=-1.7477/(1.7477+0.2644)^2=-0.4317\). The second formula gives the same: \(0.64/(1+0.64\cdot0.34)^2=0.4317\).",
 r"\(h=0.8\)、梁 \(x_0=0.3\) では \(p=1.25+0.8\cdot0.09=1.322\) です。点 \(y=0.5\) は梁の中央から \(s=0.5\sqrt{1+0.24^2}=0.5142\) のところにあります。板は \(\arctan(0.5142/1.322)=21.25^\circ\) 回り、\(K=-1.7477/(1.7477+0.2644)^2=-0.4317\) です。2 つ目の式でも \(0.64/(1+0.64\cdot0.34)^2=0.4317\) となり、一致します。",
 r"The middle of a beam is where \(y=0\) here; on a general ruled surface the point from which \(s\) is measured, where the plane turns fastest, has to be found first. It is called the striction point. A roof also has to carry its weight: along one diagonal the shell acts as an arch, along the other as a hanging cable, and both push on the edges.",
 r"ここでは梁の中央は \(y=0\) ですが、一般の線織面では、\(s\) を測る起点となる点、つまり接平面が最も速く回る点をまず見つける必要があります。これを狭窄点といいます。また屋根は重さを支えなければなりません。一方の対角線に沿って殻はアーチとして、もう一方に沿って吊り橋の綱として働き、どちらも縁を押します。",
 'Where along a beam has the tangent plane turned by exactly \\(45^\\circ\\)?','梁に沿って接平面がちょうど \\(45^\\circ\\) 回るのはどこですか？',
 r"At the distance \(s=p\) from the middle, because \(\tan45^\circ=1\).",
 r"\(\tan45^\circ=1\) なので、中央から \(s=p\) だけ離れた点です。",
 [p('h',r'Height of the raised corners \(h\)',r'上げた角の高さ \(h\)',0,1.2,.05,.8),p('x0',r'Which beam, \(x_0\)',r'梁の位置 \(x_0\)',-1,1,.05,.3),p('y',r'Plate: place along the beam \(y\)',r'板の位置：梁の上の \(y\)',-1,1,.05,.5),['fam','Beams','梁',0,2,1,2,[['one set','1 組'],['the other','もう 1 組'],['both','両方']]]])])
