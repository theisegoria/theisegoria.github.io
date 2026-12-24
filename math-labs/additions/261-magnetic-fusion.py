# Addition by hand: magnetic fusion (exec'd by build.py). All three labs are 3D.
extra_sources['mf-lawson']=('S. E. Wurzel and S. C. Hsu · Continuing progress toward fusion energy breakeven and gain as measured against the Lawson criteria (2025)','https://arxiv.org/abs/2505.03834')
add_expansion('magnetic-fusion','Magnetic fusion: holding a star in a ring','磁場核融合：輪の中に星を閉じ込める',r"""The Sun shines because light nuclei stick together in its core and give up energy as they do. The easiest pair to use on Earth is deuterium and tritium, two heavy forms of hydrogen, which join to make helium and a fast neutron.

Nuclei repel each other, so they have to meet at enormous speed. That means a gas at more than a hundred million degrees, ten times hotter than the center of the Sun. At that temperature no atom is whole: the gas is a plasma of bare nuclei and loose electrons, and no wall can touch it.

But charged particles cannot cross a magnetic field freely. They coil round its lines like beads on a wire. Bend the wire into a ring and the beads have no end to fall off. These experiments ask how hot and how long the plasma must be held, weave the field into a bottle, and show why a simple ring is not enough.""",r"""太陽が輝くのは、中心で軽い原子核どうしがくっつき、そのときにエネルギーを出すからです。地上で最も使いやすい組み合わせは、重い水素である重水素と三重水素です。くっつくとヘリウムになり、速い中性子が飛び出します。

原子核は反発し合うので、ものすごい速さでぶつからなければなりません。それには 1 億度を超える気体が必要です。太陽の中心の 10 倍の熱さです。この温度では、原子は形を保てません。裸の原子核とばらばらの電子が混じったプラズマになり、触れられる壁はどこにもありません。

ただ、電気を帯びた粒子は、磁場を自由には横切れません。針金に通したビーズのように、磁力線に巻きついて進みます。針金を輪に曲げれば、ビーズが落ちる端はなくなります。ここでの実験では、プラズマをどれだけ熱く、どれだけ長く保てばよいかを調べ、磁場で瓶を編み、単純な輪では足りない理由を確かめます。""",'physics','Forces on moving charges in a magnetic field; temperature as energy of motion; pressure and power; angles round a ring','磁場の中で動く電荷にはたらく力、運動のエネルギーとしての温度、圧力と仕事率、輪に沿った角度','R. Fitzpatrick · Plasma Physics (University of Texas at Austin lecture notes)','https://farside.ph.utexas.edu/teaching/plasma/lectures1/index.html',[
L('mf-lawson','1. How hot, how dense, how long','1. どれだけ熱く、濃く、長く',
 r"""A plasma is a leaky bucket of heat. Fusion pours some in, because the helium nucleus from each reaction stays behind and shares its energy. Heat leaks out all the time, along with a steady glow of X-rays. A fusion machine works when the pouring keeps up with the leak.

Try: Drag the gold pin along the shore, then climb inland until you stand on the flat top.

Three numbers decide it. Temperature \(T\) sets how often a meeting of two nuclei ends in fusion. Density \(n\) sets how often they meet. The holding time \(\tau_E\) says how long the heat would last if the heaters were switched off. Density and holding time only matter as a product, so two axes are enough: \(T\) one way and \(n\tau_E\) the other.

The height of the land is the gain \(Q\), the fusion power divided by the heating power fed in from outside. At the water level \(Q=1\). As the land rises, more and more of the heating is done by the helium itself, and the outside heaters matter less and less. Then comes a cliff: at ignition they are not needed at all, and \(Q\) has no limit.

Temperature helps only up to a point. Below about 4 keV the X-rays alone carry off more than fusion gives, however well the heat is held. Above some tens of keV the reaction stops getting faster while the leak keeps growing. The lowest place to climb over the cliff is near 26 keV; the lowest pressure times time is needed near 14 keV.

The pins trace more than fifty years of machines, from T-3 in 1969 to ITER, which is still being built. In that time \(n\tau_E\) and \(T\) together have risen by a factor of about ten thousand.""",
 r"""プラズマは、熱がもれるバケツのようなものです。核融合は熱を注ぎます。反応のたびに生まれるヘリウム原子核が残って、エネルギーを分け与えるからです。一方で熱は絶えずもれ、X 線の光としても出ていきます。注ぐ熱がもれる熱に追いつけば、核融合の装置は成り立ちます。

試す：金色のピンを海岸に沿ってドラッグし、それから陸を登って、平らな頂上に立ってみてください。

決め手になる数は 3 つです。温度 \(T\) は、2 つの原子核が出会ったときに核融合が起こる割合を決めます。密度 \(n\) は、出会う回数を決めます。閉じ込め時間 \(\tau_E\) は、加熱を止めたら熱がどれだけもつかを表します。密度と閉じ込め時間は積だけが効くので、軸は 2 本で足ります。\(T\) と \(n\tau_E\) です。

地面の高さは利得 \(Q\) です。核融合の出力を、外から加える加熱の出力で割ったものです。水面が \(Q=1\) です。陸を登るほど、加熱の多くをヘリウムが受け持つようになり、外からの加熱は重要でなくなります。やがて崖に出ます。自己点火では外からの加熱がまったく要らなくなり、\(Q\) には上限がなくなります。

温度を上げれば上げるほどよいわけではありません。約 4 keV より低いと、どれほどうまく熱を保っても、X 線だけで核融合の与える熱より多くが逃げます。数十 keV を超えると、反応はそれ以上速くならないのに、もれは増え続けます。崖を登る場所がいちばん低いのは 26 keV 付近です。圧力と時間の積が最も小さくてすむのは 14 keV 付近です。

ピンは、1969 年の T-3 から、まだ建設中の ITER まで、50 年以上にわたる装置を示します。その間に、\(n\tau_E\) と \(T\) を合わせた値は約 1 万倍になりました。""",
 [('Gain','利得',r"Q=\frac{P_{\rm fusion}}{P_{\rm heating}}"),
  ('Heating by helium','ヘリウムによる加熱',r"P_\alpha=\tfrac14n^2\langle\sigma v\rangle E_\alpha"),
  ('Balance of power','出力のつり合い',r"P_\alpha+P_{\rm heating}=\frac{3nT}{\tau_E}+P_{\rm X}"),
  ('Loss by X-rays','X 線による損失',r"P_{\rm X}=C\,Z_{\rm eff}\,n^2\sqrt T"),
  ('Condition for ignition','自己点火の条件',r"n\tau_E\ge\frac{3T}{\tfrac14\langle\sigma v\rangle E_\alpha-CZ_{\rm eff}\sqrt T}")],
 r'At \(T=15\) keV and \(n=10^{20}\ \mathrm{m^{-3}}\) the helium heats the plasma with \(0.386\ \mathrm{MW/m^3}\), the X-rays take \(0.021\), and a holding time of 1 s lets \(3nT/\tau_E=0.721\) leak. The heaters must supply \(0.721+0.021-0.386=0.355\). The whole fusion power is five times the helium’s share, \(1.93\ \mathrm{MW/m^3}\), so \(Q=1.93/0.355=5.4\). Ignition at this temperature needs \(\tau_E=1.97\) s, and \(Q=1\) only \(0.31\) s.',
 r'\(T=15\) keV、\(n=10^{20}\ \mathrm{m^{-3}}\) のとき、ヘリウムはプラズマを \(0.386\ \mathrm{MW/m^3}\) で加熱し、X 線は \(0.021\) を奪います。閉じ込め時間が 1 秒なら、\(3nT/\tau_E=0.721\) がもれます。外からの加熱は \(0.721+0.021-0.386=0.355\) 必要です。核融合の全出力はヘリウムの分の 5 倍の \(1.93\ \mathrm{MW/m^3}\) なので、\(Q=1.93/0.355=5.4\) です。この温度で自己点火するには \(\tau_E=1.97\) 秒が必要ですが、\(Q=1\) なら \(0.31\) 秒ですみます。',
 r'The landscape is for a plasma that is the same everywhere, half deuterium and half tritium, with ions and electrons equally hot. Real plasmas are hot only in the middle, and the pins use the values measured there, so they stand higher than the machines’ true gain: the best whole-plasma gain of any of these is about 0.6, reached by JET in 1997. Several ran on deuterium alone, and for some the ion density was estimated from the electrons. ITER’s pin is a projection. The impurity slider changes only the X-rays and not the dilution of the fuel.',
 r'この地形は、どこでも同じ状態で、重水素と三重水素が半分ずつ、イオンと電子の温度が等しいプラズマについてのものです。実際のプラズマが熱いのは中心だけで、ピンには中心での測定値を使っています。そのため、装置の本当の利得より高い位置に立っています。プラズマ全体としての最高の利得は、この中では 1997 年の JET の約 0.6 です。重水素だけで運転した装置もあり、一部のイオン密度は電子の密度から見積もった値です。ITER のピンは予測値です。不純物のスライダーが変えるのは X 線だけで、燃料が薄まる効果は含みません。',
 'Why does the product of density and holding time matter, and not each by itself?','なぜ密度と閉じ込め時間は、それぞれではなく積が大事なのですか？',
 r'Heating by fusion grows as \(n^2\), because it takes two nuclei to meet. The heat stored grows only as \(n\), and it leaks at the rate \(3nT/\tau_E\). Dividing one by the other leaves \(n\tau_E\) times something that depends on temperature alone. A thin plasma held for seconds and a dense one held for an instant can do equally well.',
 r'核融合による加熱は \(n^2\) に比例します。出会うには 2 つの原子核が要るからです。蓄えた熱は \(n\) に比例し、\(3nT/\tau_E\) の割合でもれます。両者の比をとると、\(n\tau_E\) に、温度だけで決まる量を掛けたものが残ります。薄いプラズマを数秒保つのも、濃いプラズマを一瞬だけ保つのも、同じだけの成果を出せるのです。',
 [p('lt',r'Temperature, \(\log_{10}T\) in keV',r'温度 \(\log_{10}T\)（keV）',-0.6,2,0.01,1.18),p('ln',r'Density times time, \(\log_{10}n\tau_E\)',r'密度×時間 \(\log_{10}n\tau_E\)',16.7,21.48,0.01,20),p('z',r'Impurity \(Z_{\rm eff}\)',r'不純物 \(Z_{\rm eff}\)',1,4,0.1,1)]),
L('mf-torus','2. A bottle woven from field lines','2. 磁力線で編んだ瓶',
 r"""Coils set round a ring make a field that runs round it, the long way. To hold a plasma the field must also wrap round the short way, so that every line climbs like the stripe on a candy cane.

Try: Turn on the closest simple ratio, then turn it off and raise the number of turns.

In a tokamak the second part comes from the plasma itself. The coil through the middle of the ring drives a current of millions of amperes through the plasma, and that current makes its own field round it. The two add up to a helix, and the helix winds over a surface shaped like the skin of an onion ring. Surfaces of different depth sit one inside another and never touch.

How tightly a line winds is measured by \(q\): the number of turns the long way for each turn the short way. If \(q\) is a simple ratio such as \(2\) or \(5/2\) the line meets its own tail and closes. Otherwise it goes on forever and paints the whole surface, as the slice shows.

More current means a tighter twist and better holding, up to a limit. If \(q\) at the edge falls below 2, the plasma column kinks like an overtwisted rope and hits the wall. Working tokamaks keep it near 3.

The coils have the shape of a D for a reason of their own. Their magnetic pull is strongest on the inside of the ring, and a coil whose curve tightens in just the right proportion carries that pull as pure tension, with no bending.""",
 r"""輪のまわりに並べたコイルは、輪に沿って長い方向に回る磁場をつくります。プラズマを保つには、磁場が短い方向にも巻いていなければなりません。どの磁力線も、床屋の看板の縞のように、ねじれながら進む必要があります。

試す：「最も近い簡単な比」を選び、次に元に戻して周回の数を増やしてください。

トカマクでは、2 つ目の成分をプラズマ自身がつくります。輪の中心を通るコイルが、プラズマに数百万アンペアの電流を流します。その電流が、自分のまわりに磁場をつくります。2 つを合わせるとらせんになり、輪切りの玉ねぎの皮のような形の面の上を巻いていきます。深さの違う面は入れ子になっていて、触れ合うことはありません。

巻き方の強さは \(q\) で測ります。短い方向に 1 周する間に、長い方向に何周するかという数です。\(q\) が \(2\) や \(5/2\) のような簡単な比なら、磁力線は自分の出発点に戻って閉じます。そうでなければ永遠に続き、断面の図が示すように、面全体を塗りつぶします。

電流を増やすとねじれが強くなり、閉じ込めもよくなりますが、限度があります。縁での \(q\) が 2 を下回ると、プラズマの柱はねじりすぎた縄のように折れ曲がり、壁に当たります。実際のトカマクは 3 くらいに保って運転します。

コイルが D の字の形をしているのにも理由があります。コイルを引っ張る磁気の力は、輪の内側ほど強くなります。それに合わせた割合で曲がり方をきつくしたコイルは、曲げの力を受けず、引っ張りだけでこの力を支えられます。""",
 [('Winding of a field line','磁力線の巻き',r"q=\frac{\text{turns the long way}}{\text{turns the short way}}"),
  ('From the field','磁場から求める',r"q=\frac1{2\pi}\oint\frac{B_\phi}{R\,B_p}\,dl"),
  ('The surfaces','磁気面',r"\begin{aligned}\psi=A\bigl[&R^2Z^2\\&{}+\tfrac{\kappa^2}4(R^2-R_m^2)^2\bigr]\end{aligned}"),
  ('Current in the plasma','プラズマの電流',r"\mu_0I=\oint B_p\,dl"),
  ('Curve of the coil','コイルの曲がり方',r"\rho_{\rm curve}\propto R")],
 r'At 15 million amperes this ring has \(q=1.89\) near the center and \(2.80\) at the edge. Doubling the current halves both, since the wrapped field doubles while the long one stays put; the edge would reach the limit of 2 at \(15\times2.80/2=21\) million amperes. The surface with \(q=9/4\) lies at \(0.73\) of the way from center to edge: a line there closes after 9 turns the long way and 4 the short way.',
 r'1500 万アンペアのとき、この輪では中心付近で \(q=1.89\)、縁で \(2.80\) です。電流を 2 倍にすると、短い方向の磁場だけが 2 倍になるので、どちらも半分になります。縁が限度の 2 に達するのは \(15\times2.80/2=21\)、つまり 2100 万アンペアのときです。\(q=9/4\) の面は、中心から縁まで \(0.73\) のところにあります。そこの磁力線は、長い方向に 9 周、短い方向に 4 周して閉じます。',
 r'The field is an exact solution of the equations of a plasma at rest, found by Solov’ev, with the size, field and current of a reactor-scale tokamak. It assumes one particular way for pressure and current to spread, so real profiles of \(q\) rise more steeply toward the edge. The exhaust channel at the bottom of the vessel, the heating systems, ports and the cold box around the coils are left out, and the pink skins stand for a glow that in a real machine is bright only at the cool edge.',
 r'この磁場は、静止したプラズマの方程式の厳密な解で、ソロヴィヨフが見つけたものです。大きさ、磁場、電流は、発電炉規模のトカマクに合わせてあります。圧力と電流の広がり方に特別な形を仮定しているので、実際の \(q\) は縁に向かってもっと急に大きくなります。容器の底の排気部分、加熱装置、窓、コイルを包む低温の容器は省いています。桃色の膜はプラズマの光を表しますが、実際に明るく光るのは温度の低い縁だけです。',
 'Two neighboring surfaces have slightly different q. Why does that make the bottle stronger?','隣り合う 2 つの面では q が少し違います。それが瓶を丈夫にするのはなぜですか？',
 r'Lines on the two surfaces cross at an angle, like the threads of a cloth. A bulge that lines up with the field on one surface is out of line on the next, so it cannot grow through many layers without bending field lines, and that costs energy.',
 r'2 つの面の磁力線は、布の縦糸と横糸のように角度をもって交わります。ある面で磁場に沿ったふくらみは、次の面では磁場に沿いません。何層にもわたって育つには磁力線を曲げなければならず、それにはエネルギーが要ります。',
 [p('rho','Surface, from center (0) to edge (1)','面の深さ（中心 0、縁 1）',0.05,1,0.01,0.7),p('I','Current in the plasma (million A)','プラズマの電流（100 万 A）',5,24,0.5,15),p('turns','Turns the long way','長い方向の周回の数',1,40,1,12),c('snap','Surface used','使う面',0,1,1,0,[['As chosen','選んだ面'],['Closest simple ratio','最も近い簡単な比']])]),
L('mf-drift','3. Why a plain ring leaks','3. 単なる輪がもれる理由',
 r"""A charged particle in a magnetic field runs in a circle, and if it also moves along the field it traces a coil. Bend the field into a ring and it looks as if the coil could go round forever. It cannot.

Try: Set the plasma current to zero and press Release. Then bring the current back.

In a ring the coils of wire are crowded together on the inside, so the field is stronger there. A strong field bends the path tightly and a weak one loosely. A nucleus therefore makes a slightly smaller arc on the inside of each loop than on the outside, and the loops do not close. Each one lands a little higher than the last. The nucleus drifts up, and an electron, circling the other way, drifts down.

It gets worse. With positive charge gathering at the top and negative at the bottom, an electric field appears, and that field pushes the whole plasma outward into the wall. A plain ring loses its plasma in far less than a thousandth of a second.

Twisting the field cures it. A particle that follows a twisted line spends half its time above the middle and half below. The drift is still upward, but above the middle that is away from the center, and below it that is toward the center. Over a full circuit the two cancel.

Some particles have a twist of their own. Moving into the stronger field on the inside turns their forward motion into circling, and if they had little forward speed to begin with they stop and turn back. Their paths, seen in a slice, look like bananas, and their width sets how well a real machine holds its heat.""",
 r"""磁場の中の荷電粒子は円を描きます。磁場に沿っても動いていれば、道筋はらせんになります。磁場を輪に曲げれば、らせんは永遠に回り続けられそうに見えます。ところが、そうはいきません。

試す：プラズマの電流を 0 にして「放つ」を押してください。次に電流を戻してください。

輪では、コイルが内側で込み合っているので、磁場は内側ほど強くなります。強い磁場は道筋をきつく曲げ、弱い磁場はゆるく曲げます。そのため、原子核の描く弧は、1 回りごとに内側で少し小さく、外側で少し大きくなり、輪が閉じません。1 回りするたびに、前より少し高いところに来ます。原子核は上へずれ、逆向きに回る電子は下へずれます。

さらに悪いことが起こります。上に正の電荷、下に負の電荷がたまると電場ができ、その電場がプラズマ全体を外側の壁へ押しやります。単なる輪は、1000 分の 1 秒よりずっと短い時間でプラズマを失います。

磁場をねじれば解決します。ねじれた磁力線に沿って進む粒子は、時間の半分を中央より上で、半分を下で過ごします。ずれは相変わらず上向きですが、上にいるときは中心から離れる向き、下にいるときは中心へ近づく向きです。1 周すると打ち消し合います。

変わった動きをする粒子もあります。内側の強い磁場へ入ると、前へ進む動きが回る動きに変わります。もともと前へ進む速さが小さい粒子は、途中で止まって引き返します。その道筋は断面で見るとバナナの形になり、バナナの幅が、実際の装置が熱をどれだけ保てるかを左右します。""",
 [('Force on the particle','粒子にはたらく力',r"m\frac{d\mathbf v}{dt}=e\,\mathbf v\times\mathbf B"),
  ('Radius of the coil','巻きの半径',r"r_c=\frac{m v_\perp}{eB}"),
  ('Drift in a plain ring','単なる輪でのずれ',r"v_d=\frac{m}{eBR}\Bigl(v_\parallel^2+\tfrac12v_\perp^2\Bigr)"),
  ('Condition to be mirrored','折り返す条件',r"\sin^2\theta>\frac{B_{\rm start}}{B_{\rm inside}}")],
 r'A deuteron of 100 keV moves at \(3.1\times10^6\) m/s. In this ring, starting halfway out at \(70^\circ\) to the field, it coils with a radius of \(2.4\) cm. Without current it drifts up at \(12\) km/s. That is slow beside its own speed, but the edge of the plasma is little more than a meter away, and it is there in about a ten-thousandth of a second. With three million amperes it is held, and since \(70^\circ\) is more than the \(60^\circ\) at which the inner field turns particles back, it moves on a banana path.',
 r'100 keV の重水素原子核の速さは \(3.1\times10^6\) m/s です。この輪で、中心と縁の中間から磁場に対して \(70^\circ\) で出発すると、半径 \(2.4\) cm のらせんを描きます。電流がなければ \(12\) km/s で上へずれます。自分の速さに比べれば遅いのですが、プラズマの縁までは 1 m 余りしかなく、約 1 万分の 1 秒で着いてしまいます。300 万アンペアを流すと閉じ込められます。\(70^\circ\) は、内側の磁場が粒子を引き返させる境目の \(60^\circ\) より大きいので、道筋はバナナ形になります。',
 r'The path is the exact motion of one particle in a fixed field: it meets no others, and the electric field that builds up in a plain ring is described but not simulated, so the real loss is faster than shown. In a real plasma collisions knock particles from one path to another, and turbulence carries out most of the heat. The particle is followed for 130 millionths of a second at most.',
 r'この道筋は、変化しない磁場の中での 1 個の粒子の正確な運動です。ほかの粒子とは出会いません。単なる輪に生じる電場は文章で説明しただけで、計算には入れていないので、実際にはもっと早く失われます。現実のプラズマでは、衝突によって粒子が別の道筋へ移り、乱流が熱の大部分を運び出します。粒子を追うのは長くても 100 万分の 130 秒です。',
 'The drift is always upward for a deuteron. How can it be harmless in a twisted field?','重水素原子核のずれは、いつも上向きです。ねじれた磁場では、なぜ害にならないのですか？',
 r'Because the particle does not stay in one place. Upward means outward from the center when it is above the middle, and inward when it is below. The twist carries it through both halves at the same rate, so what it gains above it gives back below.',
 r'粒子が 1 か所にとどまらないからです。上向きのずれは、中央より上では中心から離れる向き、下では中心へ近づく向きです。ねじれが粒子を両方の側へ同じ割合で運ぶので、上でずれた分を下で取り戻します。',
 [p('I','Current in the plasma (million A)','プラズマの電流（100 万 A）',0,4,0.1,3),p('pitch','Angle between velocity and field (°)','速度と磁場の間の角度（°）',10,88,1,70),p('E','Energy (keV)','エネルギー（keV）',20,300,5,100),p('r0','Start, from center (0) to edge (1)','出発点（中心 0、縁 1）',0.15,0.9,0.01,0.5)])])
