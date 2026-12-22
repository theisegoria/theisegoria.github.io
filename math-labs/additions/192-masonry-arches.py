# Addition by hand: arches, vaults and domes, thrust lines in stone (exec'd by build.py). Labs 1 and 2 are 3D.
add_expansion('masonry-arches','Arches, vaults and domes: thrust lines in stone','アーチ、ヴォールト、ドーム：石の中の推力線',r"""A stone arch has no glue worth the name: its mortar is weak, its stones are many times stronger than the loads ever ask, and yet bridges and cathedrals built this way have stood for centuries. The reason is geometry.

Compression has to pass from stone to stone, and the path it takes, the line of thrust, is set by statics alone: it is the shape a hanging chain would take under the same loads, turned upside down, as Robert Hooke saw in 1675. As long as some such line fits inside the masonry the structure stands, whatever its cracks; if none fits, it turns into a mechanism and falls, by hinging open at a few joints.

Jacques Heyman's plastic theory of masonry made this precise, and it turns the safety of a cathedral into a question of shape rather than strength. Domes add a second direction: their horizontal rings can carry compression, but in the lower part of a dome they are stretched, which masonry cannot resist.

These experiments load a stone arch until it hinges and collapses, find where a dome's hoops go into tension and what an oculus and lantern change, and balance a Gothic vault's thrust on a flying buttress and its pinnacle.""",r"""石のアーチには、接着剤と呼べるものがありません。モルタルは弱く、石は実際にかかる荷重の何倍も強いのですが、それでもこのように造られた橋や聖堂は何世紀も立ち続けてきました。その理由は幾何学にあります。

圧縮力は石から石へ伝わらなければならず、その経路である推力線は、静力学だけで決まります。1675 年にロバート・フックが見抜いたように、それは同じ荷重を吊るした鎖がとる形を上下逆さまにしたものです。そのような線が一本でも石積みの中に収まれば、ひび割れがあっても構造は立ちます。一本も収まらなければ、構造はいくつかの目地でヒンジのように開いて機構になり、崩れます。

ジャック・ヘイマンの石造構造の塑性理論はこれを厳密にし、聖堂の安全を、強さではなく形の問題に変えました。ドームには第二の方向が加わります。水平な輪は圧縮を受けられますが、ドームの下部では引き伸ばされ、石積みはそれに耐えられません。

ここでの実験では、石のアーチに荷重をかけてヒンジができて崩れるまで追い、ドームの周方向の輪が引張になる場所と、天窓とランタンがそれをどう変えるかを調べ、ゴシックのヴォールトの推力をフライング・バットレスとピナクルで釣り合わせます。""",'engineering','Statics of rigid bodies: force and moment equilibrium; vectors; the catenary and funicular polygons','剛体の静力学（力とモーメントのつり合い）、ベクトル、カテナリーと連力図','J. Heyman · The stone skeleton, International Journal of Solids and Structures 2 (1966), pp. 249-279','https://doi.org/10.1016/0020-7683(66)90018-7',[
L('thrust-line-arch',"1. Hooke's hanging chain inverted: the line of thrust in a loaded arch","1. 逆さにしたフックの鎖：荷重を受けたアーチの推力線",
 r"""Cut an arch at any joint and the part on one side must be held in equilibrium by the force the other side exerts across the cut. Masonry can only push, so that force is a compression, and it acts at a single point on the joint. Join those points from one springing to the other and you have the line of thrust.

Try: Move the weight towards the haunch and watch how close the line of thrust comes to the edge at each joint.

It is a funicular polygon: with horizontal thrust \(H\) and the loads hung on it, its shape follows from \(H\,y''=-w(x)\) exactly as a hanging chain's does, but upside down. Statics alone does not fix the line. Choosing the thrust and where the line meets the two springings gives a three-parameter family of lines, each in equilibrium with the same loads, and the arch is statically indeterminate. Heyman's safe theorem cuts through that: if any one of them lies inside the masonry, the arch will stand.

Here the line drawn is the one that stays furthest from the edges, and the figure beside it shows how close it comes at every joint. Inside the middle third every joint is compressed across its whole width, Rankine's old rule. Beyond it, joints carry the load on part of their width and hairline cracks may open, harmlessly.

Where the line touches an edge the joint becomes a hinge. Move the weight towards the haunch and four hinges appear, alternating between intrados and extrados; push it further and no line fits, and the arch folds as a four-bar linkage. The load at which that happens can also be found the other way, by trying every four-hinge mechanism and asking which needs the least load to lower its weights: the upper-bound theorem. For a voussoir arch the two answers meet.""",
 r"""アーチをどこかの目地で切ると、片側の部分は、反対側が切り口を通して及ぼす力によってつり合っていなければなりません。石積みは押すことしかできないので、その力は圧縮で、目地上の一点に作用します。一方の起拱点から他方の起拱点までその点を結ぶと、推力線になります。

試す：おもりを腰の方へ動かし、各目地で推力線がどこまで縁に近づくかを見てください。

推力線は連力図で、水平推力 \(H\) と吊るした荷重から、吊るした鎖とまったく同じように \(H\,y''=-w(x)\) によって形が決まりますが、上下は逆です。静力学だけでは推力線は決まりません。推力と、線が 2 つの起拱点に交わる位置を選ぶと、同じ荷重とつり合う 3 パラメータの推力線の族が得られ、アーチは不静定です。ヘイマンの安全定理はこれを一刀両断にします。そのうちの一本でも石積みの中にあれば、アーチは立つのです。

ここで描いているのは縁から最も遠く離れた線で、隣の図は各目地で線がどこまで縁に近づくかを示しています。中央 3 分の 1 の内側では、すべての目地が幅全体で圧縮されています。これがランキンの昔からの規則です。それを外れると、目地は幅の一部だけで荷重を受け、細いひび割れが開くことがありますが、害はありません。

線が縁に触れたところで、目地はヒンジになります。おもりを腰の方へ動かすと、内輪と外輪に交互に 4 つのヒンジが現れます。さらに押すと収まる線はなくなり、アーチは 4 節リンクとして折れ曲がります。それが起こる荷重は、逆の道筋からも求められます。4 つのヒンジをもつあらゆる機構を試し、重りを下げるのに必要な荷重が最も小さいものを探すのです。これが上界定理で、迫石のアーチでは 2 つの答えが一致します。""",
 [('Line of thrust','推力線',r"H\,\frac{d^2y}{dx^2}=-w(x)"),
  ('Arch stands','アーチが立つ条件',r"\begin{aligned}e_j&=\frac{\text{offset of the thrust at joint } j}{t/2}\\&\in[-1,1]\ \text{(safe theorem)}\end{aligned}"),
  ('Middle third','中央 3 分の 1',r"|e_j|\le\tfrac13\ \text{(no tension)}"),
  ('Collapse load','崩壊荷重',r"P_c=\min_{\text{mechanisms}}\frac{-\sum_i w_i\,\delta y_i}{\delta y_P}")],
 r"A semicircular arch spanning \(10\) m, \(0.75\) m thick (\(t/R=0.15\)) and \(1.5\) m deep in stone of \(22\ \mathrm{kN/m^3}\) weighs \(\pi\times5\times0.75\times1.5\times22=389\) kN. Under its own weight the most central line of thrust has \(H=77\) kN and reaches \(0.71\) of the half-thickness. A weight of \(47\) kN (\(0.12W\)) placed \(2.4\) m left of the crown raises that to \(0.84\), with reactions \(232\) and \(203\) kN. The same weight brings the arch down at \(P_c=84\) kN, when hinges open at four joints. With no load at all, the thinnest semicircle that can stand has \(t/R=0.1075\), with hinges at the crown, at the springings and \(54.5^\circ\) from the crown, as Milankovitch found in 1907.",
 r"幅 \(10\) m、厚さ \(0.75\) m（\(t/R=0.15\)）、奥行き \(1.5\) m の半円アーチを、単位体積重量 \(22\ \mathrm{kN/m^3}\) の石で造ると、重さは \(\pi\times5\times0.75\times1.5\times22=389\) kN です。自重だけのとき、最も中央寄りの推力線は \(H=77\) kN で、厚さの半分の \(0.71\) まで達します。頂部から左へ \(2.4\) m のところに \(47\) kN（\(0.12W\)）のおもりを置くと、それが \(0.84\) まで上がり、反力は \(232\) kN と \(203\) kN です。同じ位置のおもりが \(P_c=84\) kN になると、4 つの目地でヒンジが開いてアーチは崩れます。荷重がまったくないとき、立っていられる最も薄い半円アーチは \(t/R=0.1075\) で、ヒンジは頂部、起拱点、頂部から \(54.5^\circ\) の位置にできます。1907 年にミランコヴィッチが求めた結果です。",
 r"The theory assumes what Heyman assumed: stone has no tensile strength, effectively unlimited compressive strength and enough friction that joints never slide. Crushing would matter only for very large arches, and sliding for very flat ones. The point load acts vertically on the extrados through the weight's center; fill over the haunches, which in a real bridge adds both weight and sideways support, is left out, so real arches are stronger than this one. The collapse is shown with its movement enlarged.",
 r"理論はヘイマンと同じ仮定をおいています。石には引張強度がなく、圧縮強度は事実上無限で、目地は十分な摩擦があって滑らないとします。圧壊が問題になるのは非常に大きなアーチだけで、滑りが問題になるのは非常に平たいアーチだけです。集中荷重は、おもりの中心を通って外輪に鉛直に作用するとしています。実際の橋で腰の上に詰める充填材は、重さと横からの支えの両方を加えますが、ここでは省いているので、実際のアーチはこれより強くなります。崩壊の動きは拡大して描いています。",
 'Why does a heavy load at the haunch of an arch threaten it more than the same load at the crown?','アーチの腰に置いた重い荷重が、頂部に置いた同じ荷重よりも危険なのはなぜですか？',
 r"A load at the crown is symmetric, and the line of thrust can stay centered by simply growing flatter and pushing harder. A load at the haunch bends the line sharply under it and tilts it elsewhere, so it is driven towards the extrados there and the intrados on the other side, and four hinges form at a much smaller load.",
 r"頂部の荷重は左右対称なので、推力線は平たくなって強く押すだけで中央にとどまれます。腰の荷重は、その真下で推力線を鋭く曲げ、ほかの場所では傾けるので、線はそこでは外輪の方へ、反対側では内輪の方へ押しやられ、ずっと小さな荷重で 4 つのヒンジができます。",
 [c('shape','Arch','アーチ',0,2,1,0,[['Semicircular','半円'],['Segmental','欠円'],['Pointed','尖頭']]),p('tR',r'Thickness \(t/R\)',r'厚さ \(t/R\)',0.06,0.3,0.005,0.15),p('P',r'Load \(P/W\)',r'荷重 \(P/W\)',0,1.5,0.01,0.12),p('xp','Load position (fraction of half-span)','荷重の位置（半スパンに対する割合）',-1,1,0.01,-0.5)]),
L('dome-hoops','2. Domes: meridians, hoops and the angle where they crack','2. ドーム：子午線、周方向の輪、ひび割れる角度',
 r"""Think of a dome as a stack of arches, the meridians, crossed by horizontal rings, the hoops. Unlike a single arch, a dome can carry its load in two directions at once, and if it is thin enough to bend very little, membrane theory gives the forces from equilibrium alone.

Try: Drag the knob to open the oculus.

For a spherical dome of radius \(R\) and weight \(w\) per unit area, the cap above any ring must be held up by the meridional force \(N_\varphi\) acting round that ring, which gives \(N_\varphi=-wR/(1+\cos\varphi)\), compressive everywhere, from \(-wR/2\) at the crown to \(-wR\) at the base of a hemisphere. The hoop force then follows from the balance across the shell's thickness, \(N_\varphi+N_\theta=-wR\cos\varphi\).

Near the crown the hoops are squeezed, but they go into tension where \(\cos^2\varphi+\cos\varphi=1\), at \(\varphi=51.83^\circ\) from the crown, for any size of dome. Below that the courses are stretched, and masonry with no tensile strength cracks along the meridians; the lower dome then stands as a ring of separate arches, slices of an orange, each a funicular problem of its own, as Poleni showed for St Peter's in Rome in 1748.

Builders added iron chains round the base, thickened the haunches, or stopped the dome above the tension zone and took the outward thrust with a ring. An oculus at the crown, like the Pantheon's, removes the heaviest load path and pushes the change of sign lower; a lantern on the oculus ring brings a concentrated load that the top courses must carry round as a compression ring.""",
 r"""ドームを、子午線というアーチを積み重ね、それを水平な輪、つまり周方向の輪が横切ったものと考えてください。1 つのアーチと違い、ドームは荷重を同時に 2 方向に運ぶことができ、ほとんど曲がらないほど薄ければ、膜理論によってつり合いだけから力が決まります。

試す：つまみをドラッグして天窓を開けてください。

半径 \(R\)、単位面積あたりの重さ \(w\) の球形ドームでは、ある輪より上のキャップは、その輪のまわりに作用する子午線方向の力 \(N_\varphi\) で支えられていなければならず、そこから \(N_\varphi=-wR/(1+\cos\varphi)\) が得られます。これはどこでも圧縮で、半球では頂部の \(-wR/2\) から基部の \(-wR\) まで変わります。周方向の力は、殻の厚さ方向のつり合い \(N_\varphi+N_\theta=-wR\cos\varphi\) から決まります。

頂部付近では輪は締めつけられていますが、\(\cos^2\varphi+\cos\varphi=1\) となる頂部から \(\varphi=51.83^\circ\) のところで引張に変わり、これはドームの大きさによりません。それより下では各段が引き伸ばされ、引張強度のない石積みは子午線に沿ってひび割れます。するとドームの下部は、オレンジの房のように互いに離れたアーチの輪として立ち、それぞれが独立した連力図の問題になります。1748 年にポレーニがローマのサン・ピエトロ大聖堂について示したとおりです。

建設者たちは、基部に鉄の鎖を回したり、腰を厚くしたり、引張域より上でドームを終えて外向きの推力をリングで受けたりしました。パンテオンのように頂部に天窓（オクルス）を開けると、最も重い荷重の経路が取り除かれ、符号の変わる位置が下がります。天窓の輪の上のランタンは集中荷重をもたらし、最上段はそれを圧縮リングとして回して運ばなければなりません。""",
 [('Force along the meridians','子午線方向の力',r"N_\varphi=-\frac{wR(\cos\varphi_0-\cos\varphi)+Q\sin\varphi_0}{\sin^2\varphi}"),
  ('Force in the hoops','周方向の力',r"N_\theta=-wR\cos\varphi-N_\varphi"),
  ('Where the hoops go slack','周方向の力が 0 になる角度',r"\begin{aligned}&\varphi_0=0,\ Q=0:\\&\ N_\theta=wR\Bigl(\frac{1}{1+\cos\varphi}-\cos\varphi\Bigr)=0\\&\quad\iff\cos\varphi=\frac{\sqrt5-1}{2}\\&\quad\varphi=51.83^\circ\end{aligned}")],
 r"A hemisphere of radius \(20\) m, \(1.2\) m thick in stone of \(22\ \mathrm{kN/m^3}\), has \(w=26.4\ \mathrm{kN/m^2}\) and weighs \(2\pi R^2w=66.4\) MN. At the crown both forces are \(-wR/2=-264\) kN/m, a compression of \(0.22\) MPa. At the base \(N_\varphi=-wR=-528\) kN/m and \(N_\theta=+528\) kN/m, a hoop tension of \(0.44\) MPa: several times what lime mortar can bear, so the dome cracks below \(51.8^\circ\). Opening an oculus of half-angle \(12^\circ\), as in the Pantheon, moves the change of sign down to \(53.6^\circ\).",
 r"半径 \(20\) m、厚さ \(1.2\) m の半球を単位体積重量 \(22\ \mathrm{kN/m^3}\) の石で造ると、\(w=26.4\ \mathrm{kN/m^2}\) で、重さは \(2\pi R^2w=66.4\) MN です。頂部では 2 つの力はどちらも \(-wR/2=-264\) kN/m で、\(0.22\) MPa の圧縮です。基部では \(N_\varphi=-wR=-528\) kN/m、\(N_\theta=+528\) kN/m で、\(0.44\) MPa の周方向引張になります。石灰モルタルが耐えられる値の数倍なので、ドームは \(51.8^\circ\) より下でひび割れます。パンテオンのように半角 \(12^\circ\) の天窓を開けると、符号の変わる位置は \(53.6^\circ\) まで下がります。",
 r"Membrane theory ignores bending, which matters near the base and round any ring where the shell meets a stiffer element; it also takes the shell as uniform, whereas real domes thin towards the crown and use lighter material there, which changes the numbers but not the story. The cracked dome is drawn schematically: real cracks follow the joints and their widths are millimeters. The lantern is taken as a ring load on the oculus edge.",
 r"膜理論は曲げを無視しますが、曲げは基部付近や、殻がより硬い部材と接する輪のまわりでは重要になります。また殻を一様としていますが、実際のドームは頂部へ向かって薄くなり、頂部には軽い材料を使っています。それで数値は変わりますが、話の筋は変わりません。ひび割れたドームは模式的に描いています。実際のひび割れは目地に沿い、幅はミリメートル単位です。ランタンは天窓の縁にかかる輪荷重としています。",
 'Why does the hoop force change sign at the same angle for every hemispherical dome?','どの半球ドームでも、周方向の力が同じ角度で符号を変えるのはなぜですか？',
 r"Both membrane forces are proportional to \(wR\), so the size and the weight only scale them. Where the hoop force vanishes is set by \(\cos^2\varphi+\cos\varphi=1\), a condition on the angle alone.",
 r"2 つの膜力はどちらも \(wR\) に比例するので、大きさと重さはそれらを拡大縮小するだけです。周方向の力が 0 になる位置は \(\cos^2\varphi+\cos\varphi=1\) で決まり、これは角度だけの条件です。",
 [c('mode','Dome','ドーム',0,1,1,0,[['Uncracked membrane','ひび割れのない膜'],['Cracked masonry','ひび割れた石積み']]),p('phi0',r'Oculus half-angle \(\varphi_0\) (°)',r'天窓の半角 \(\varphi_0\)（°）',0,30,0.5,0),p('PL','Lantern weight (fraction of the dome)','ランタンの重さ（ドームに対する割合）',0,0.1,0.005,0),p('phiB',r'Base angle \(\varphi_b\) (°)',r'基部の角度 \(\varphi_b\)（°）',45,90,1,90)]),
L('flying-buttress','3. Rib vault and flying buttress: carrying the thrust out to a pier','3. リブ・ヴォールトとフライング・バットレス：推力を控え壁へ運ぶ',
 r"""A Gothic nave vault is a thin stone shell, ribs and webs, spanning between the clerestory walls high above the floor. Like any arch it pushes outward at its springing, and the walls between the tall windows are far too slender to resist. The builders carried that thrust \(H\) across the aisle roof on flying buttresses, half-arches leaning against massive piers set outside, and loaded the piers with pinnacles.

Try: Drag the pinnacle higher and watch the line of thrust in the pier turn downward.

Treat the vault's section as a funicular arch of span \(s\), rise \(f\) and weight \(W_v\): its thrust is about \(W_vs/8f\), so a pointed vault with a higher rise pushes less, one reason for the pointed arch. In the pier, the line of thrust is fixed by statics bed by bed: at each horizontal joint the vertical load above it is the pinnacle plus the stone above, the horizontal force is \(H\), and the resultant crosses the bed at \(x=b/2+Hz/V(z)\).

Two things can go wrong. If the resultant leaves the base, the pier overturns about its outer toe; if it leaves the middle third, part of the base lifts. And near the top, where the flyer delivers its full thrust onto stones with almost nothing on top of them, the ratio \(H/V\) can exceed the friction between stones and the upper courses slide off. That is where the pinnacle works: a few hundred kilonewtons of stone on top turn the resultant downward where the pier needs it most. Drag the pinnacle higher and watch both measures.""",
 r"""ゴシック聖堂の身廊のヴォールトは、リブとウェブからなる薄い石の殻で、床のはるか上で高窓層の壁の間に架かっています。どのアーチとも同じく起拱点で外向きに押しますが、高い窓の間の壁は細すぎてそれに抵抗できません。建設者たちはその推力 \(H\) を、側廊の屋根を越えるフライング・バットレス、つまり外に建てた重い控え壁にもたれかかる半アーチで運び、控え壁にはピナクルを載せました。

試す：ピナクルを高くドラッグし、控え壁の中の推力線が下向きに曲がる様子を見てください。

ヴォールトの断面を、スパン \(s\)、ライズ \(f\)、重さ \(W_v\) の連力図アーチとみなすと、推力は約 \(W_vs/8f\) です。ライズの高い尖頭ヴォールトほど押す力が小さいのは、尖頭アーチが使われた理由の一つです。控え壁の中の推力線は、目地ごとに静力学で決まります。各水平目地では、上にある鉛直荷重はピナクルとその上の石、水平力は \(H\) で、合力は \(x=b/2+Hz/V(z)\) で目地を横切ります。

うまくいかない場合は 2 つあります。合力が基部の外に出れば、控え壁は外側の端を中心に倒れます。中央 3 分の 1 を外れれば、基部の一部が浮き上がります。そして頂部付近では、フライング・バットレスが上にほとんど何も載っていない石に推力をすべて渡すので、比 \(H/V\) が石どうしの摩擦を超え、上の段が滑り出すことがあります。ピナクルが働くのはそこです。上に載せた数百キロニュートンの石が、控え壁が最も必要とする場所で合力を下向きに曲げます。ピナクルを高くドラッグして、両方の指標を観察してください。""",
 [('Thrust of the vault','ヴォールトの推力',r"H\approx\frac{W_v\,s}{8f}"),
  ('Weight above a bed','目地にかかる重さ',r"V(z)=W_p+\gamma\,b\,d\,z"),
  ('Line of thrust in the pier','控え壁の推力線',r"x(z)=\frac b2+\frac{H\,z}{V(z)}"),
  ('Three checks','3 つの確認',r"\begin{aligned}\text{overturning: }&x(h)\le b\\\text{no lifting: }&x(h)\le\tfrac23b\\\text{no sliding: }&\frac{H}{V}\le\mu\approx0.6\end{aligned}")],
 r"A vault weighing \(600\) kN per bay over a \(12\) m nave with a rise of \(5\) m thrusts \(H=600\times12/(8\times5)=180\) kN. A pier \(3.5\) m wide and \(2\) m deep weighs \(22\times3.5\times2=154\) kN per meter of height, so over \(16\) m it weighs \(2464\) kN; with no pinnacle the base resultant is at \(1.75+180\times16/2464=2.92\) m, \(0.83b\), outside the middle third but inside the base, a safety factor of \(1.50\) against overturning. One meter below the flyer, \(H/V=180/154=1.17\): the top would slide. A pinnacle of \(1.4\) m square section and height \(3.4\) m adds \(146\) kN and brings \(H/V\) down to \(0.6\).",
 r"ベイあたり \(600\) kN のヴォールトが、ライズ \(5\) m で \(12\) m の身廊に架かると、推力は \(H=600\times12/(8\times5)=180\) kN です。幅 \(3.5\) m、奥行き \(2\) m の控え壁は高さ 1 m あたり \(22\times3.5\times2=154\) kN で、\(16\) m では \(2464\) kN です。ピナクルがなければ基部での合力は \(1.75+180\times16/2464=2.92\) m、つまり \(0.83b\) にあり、中央 3 分の 1 の外ですが基部の内側で、転倒に対する安全率は \(1.50\) です。フライング・バットレスから 1 m 下では \(H/V=180/154=1.17\) で、頂部は滑ってしまいます。断面 \(1.4\) m 角、高さ \(3.4\) m のピナクルを載せると \(146\) kN が加わり、\(H/V\) は \(0.6\) まで下がります。",
 r"The section is schematic: the vault's thrust is estimated from a parabolic funicular rather than from the vault's real three-dimensional shape, the flyer is taken to deliver a horizontal force at one point, and the pier is a plain rectangle where real ones step out towards the ground. The friction coefficient of \(0.6\) is typical of dressed stone; mortar and iron cramps can add to it. Wind on the roof, which the same buttresses must also resist, is left out.",
 r"断面は模式的です。ヴォールトの推力は、実際の 3 次元の形ではなく放物線の連力図から見積もっています。フライング・バットレスは 1 点で水平力を伝えるとし、控え壁は単純な長方形としていますが、実際の控え壁は地面に向かって段々に張り出しています。摩擦係数 \(0.6\) は加工した石の典型的な値で、モルタルや鉄のかすがいがそれを補うこともあります。屋根に受ける風も同じバットレスが受け持たなければなりませんが、ここでは省いています。",
 'Why do Gothic piers carry pinnacles, when the pier alone is heavy enough not to overturn?','控え壁だけで転倒しないほど重いのに、ゴシックの控え壁がピナクルを載せているのはなぜですか？',
 r"Overturning depends on the whole pier, but sliding depends on each bed. Just below the point where the flyer pushes, there is almost no weight above to press the stones together, so friction cannot hold the full thrust there. The pinnacle supplies that weight exactly where it is missing.",
 r"転倒は控え壁全体で決まりますが、滑りは目地ごとに決まります。フライング・バットレスが押す位置のすぐ下には、石どうしを押しつける重さがほとんど載っていないので、摩擦は推力のすべてを支えきれません。ピナクルは、ちょうど足りない場所にその重さを補うのです。",
 [p('f',r'Vault rise \(f\) (m)',r'ヴォールトのライズ \(f\)（m）',3,9,0.1,5),p('b',r'Pier width \(b\) (m)',r'控え壁の幅 \(b\)（m）',2,5,0.1,3.5),p('hp','Pinnacle height (m)','ピナクルの高さ（m）',0,12,0.25,0)])])
