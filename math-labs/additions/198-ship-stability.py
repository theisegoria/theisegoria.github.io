# Addition by hand: ship stability, buoyancy, the metacenter and the righting arm (exec'd by build.py). Lab 1 is 3D.
add_expansion('ship-stability','Ships: buoyancy, the metacenter and why they come back upright','船：浮力、メタセンター、復原力',
 r"""A ship floats because it pushes aside its own weight of water, and it stays upright for a subtler reason. Its weight acts down through the center of gravity G, which stays put in the hull. The buoyancy acts up through the center of buoyancy B, the centroid of the underwater volume, and that point moves: heel the ship and one side's wedge of hull goes under while the other side's comes out, so B slides towards the low side.

If it slides far enough to get outboard of G, weight and buoyancy form a couple that rolls the ship back. For small angles the vertical through B always passes through one point on the centerline, the metacenter M, and the ship is stable when G lies below it; the height \(GM\) measures how stiffly. For large angles the whole story is told by the righting arm \(GZ(\varphi)\), the horizontal distance between the two forces, and the area under its curve is the energy a wind gust or a wave has to supply to capsize the ship.

Everything here is computed from the actual underwater shape of an 80 m coaster, section by section. The experiments heel the ship with a deck load and a slack ballast tank, draw its \(GZ\) curve against the international stability criteria, and roll it in a beam sea to find the resonance that bilge keels are there to tame.""",
 r"""船が浮かぶのは、自身の重さと同じだけの水を押しのけるからですが、直立していられる理由はもう少し微妙です。重さは船体の中で動かない重心 G を通って下向きにはたらきます。浮力は水中部分の体積の図心である浮心 B を通って上向きにはたらき、この点は動きます。船を傾けると、片側の船体のくさび形の部分が水に入り、反対側のくさびが水から出るので、B は低い側へ滑っていきます。

G より外側まで十分に滑れば、重さと浮力は偶力をつくり、船を元へ戻します。小さな角度では、B を通る鉛直線は常に中心線上の一点、メタセンター M を通り、G がその下にあれば船は安定です。高さ \(GM\) が、その硬さを表します。大きな角度では、2 つの力の水平距離である復原てこ \(GZ(\varphi)\) がすべてを語り、その曲線の下の面積が、突風や波が船を転覆させるのに与えなければならないエネルギーです。

ここでの計算はすべて、全長 80 m のコースターの実際の水中形状から、断面ごとに求めています。実験では、甲板の荷と液面が自由なバラストタンクで船を傾け、\(GZ\) 曲線を国際的な復原性基準と比べ、横波の中で横揺れさせて、ビルジキールが抑えるための共振を見つけます。""",
 'engineering',"Archimedes' principle, centers of mass and centroids, moments and couples, the damped driven oscillator",'アルキメデスの原理、重心と図心、モーメントと偶力、減衰のある強制振動',
 'MIT OpenCourseWare · 2.700 Principles of Naval Architecture (Fall 2014)','https://ocw.mit.edu/courses/2-700-principles-of-naval-architecture-fall-2014/',[
L('ship-heel','1. Heel the ship: B moves, G stays','1. 船を傾ける：B は動き、G は動かない',
 r"""The ship floats at a draft of 5 m, displacing 4451 t of sea water. Its center of gravity G is 4.60 m above the keel. Its center of buoyancy B, the centroid of the 4343 m³ of hull under water, is 2.57 m above the keel, below G, and yet the ship is stable, because B is not fixed.

Try: Move the stack of containers across the hatch and watch B run towards the low side as the ship heels.

Move the stack of containers across the hatch and the combined G shifts a little towards it. The ship heels, the hull on the low side pushes into the water and the high side lifts out, and the immersed shape changes: its centroid B runs across towards the low side. Equilibrium returns when B is again directly below G, that is, when the righting arm \(GZ\) of the ship with the load on its centerline equals the heeling arm \(w\,y_L\cos\varphi/\Delta\) of the offset load.

For small angles the vertical through B passes through a fixed point, the metacenter M, at height \(KM=KB+BM\) with \(BM=I/\nabla\), the second moment of the waterplane about the centerline divided by the displaced volume; the righting arm is then \(GM\sin\varphi\).

Now switch on the slack tank. The double bottom holds a half-full ballast tank 12 m wide, and its liquid surface stays level as the ship heels, so the liquid runs to the low side and adds a heeling moment of its own. The effect is the same as raising G by \(\rho_l\,i/(\rho\nabla)\), where \(\rho_l\) is the density of the liquid in the tank, \(\rho\) that of the sea, and \(i=l\,b^3/12\) is the second moment of the tank's free surface: a wide tank, even a shallow one, is worth a great deal of metacentric height. Many capsizes of ferries and fishing boats began with water sloshing across a deck.""",
 r"""船は喫水 5 m で浮かび、4451 t の海水を押しのけています。重心 G はキールから 4.60 m の高さにあります。水中にある 4343 m³ の船体の図心である浮心 B はキールから 2.57 m で、G より下にありますが、それでも船は安定です。B が固定されていないからです。

試す：コンテナの山をハッチの上で横へ動かし、船が傾くにつれて B が低い側へ移る様子を見てください。

コンテナの山をハッチの上で横へ動かすと、全体の G がわずかにそちらへ移ります。船は傾き、低い側の船体が水に押し込まれ、高い側が水から持ち上がり、水中部分の形が変わります。その図心 B は低い側へ移動します。B が再び G の真下にくると、つり合いが戻ります。つまり、荷を中心線上に置いた船の復原てこ \(GZ\) が、横にずらした荷による傾斜てこ \(w\,y_L\cos\varphi/\Delta\) に等しくなるときです。

小さな角度では、B を通る鉛直線は定点メタセンター M を通ります。その高さは \(KM=KB+BM\) で、\(BM=I/\nabla\) は水線面の中心線まわりの断面二次モーメントを排水容積で割ったものです。このとき復原てこは \(GM\sin\varphi\) です。

次に、液面が自由なタンクを有効にしてください。二重底には幅 12 m の半分まで満たしたバラストタンクがあり、船が傾いてもその液面は水平に保たれるので、液体は低い側へ流れ込み、自らの傾斜モーメントを加えます。この効果は、G を \(\rho_l\,i/(\rho\nabla)\) だけ上げたのと同じです（\(\rho_l\) は液体、\(\rho\) は海水の密度）。ここで \(i=l\,b^3/12\) はタンクの自由表面の断面二次モーメントです。幅の広いタンクは、浅くても多くのメタセンター高さを奪います。フェリーや漁船の転覆の多くは、甲板の上を横へ流れる水から始まりました。""",
 [('Righting arm','復原てこ',r"GZ(\varphi)=KN(\varphi)-KG\sin\varphi"),
  ('Metacentric height','メタセンター高さ',r"GM=KB+\frac{I_T}{\nabla}-KG"),
  ('Small angles','小さな角度',r"GZ\approx GM\sin\varphi"),
  ('Balance with the load','荷とのつり合い',r"GZ_{\rm sym}(\varphi)=\frac{w\,y_L\cos\varphi}{\Delta}"),
  ('Rise of G from the tank','タンクによる G の上昇',r"GG'_{\rm fs}=\frac{\rho_l\,l\,b^3/12}{\rho\,\nabla}")],
 r"Two loaded 40 ft containers, 60 t in all, stand 4 m off the centerline on the hatch. The displacement rises to 4511 t and KG to 4.685 m, so with KM = 5.389 m the metacentric height is 0.704 m. The small-angle estimate is \(\tan\varphi=60\times4/(4511\times0.704)=0.0756\), \(4.3^\circ\), and the full calculation with the ballast held still gives \(4.27^\circ\). The slack tank (12 m by 12 m, half full of sea water) has \(i=12\times12^3/12=1728\ \mathrm{m}^4\), so it costs \(1728/4401=0.393\) m: the effective GM falls to 0.311 m and the ship settles at \(7.97^\circ\), nearly twice the heel.",
 r"積んだ 40 フィートコンテナ 2 個、合計 60 t が、ハッチの上で中心線から 4 m 離れて置かれています。排水量は 4511 t、KG は 4.685 m に上がり、KM = 5.389 m なので、メタセンター高さは 0.704 m です。小角度の見積もりは \(\tan\varphi=60\times4/(4511\times0.704)=0.0756\)、つまり \(4.3^\circ\) で、バラストを固定した完全な計算では \(4.27^\circ\) です。液面が自由なタンク（12 m × 12 m、海水で半分）は \(i=12\times12^3/12=1728\ \mathrm{m}^4\) なので、\(1728/4401=0.393\) m を失わせます。実効 GM は 0.311 m に下がり、船は \(7.97^\circ\) で落ち着きます。傾斜はほぼ 2 倍です。",
 r"The hull is a generic coaster form (80 m between perpendiculars, 13.6 m beam, 7.2 m depth, block coefficient 0.80), not a particular ship, and its hydrostatics are computed exactly for its polygonal sections at 33 stations. Trim is held at zero, so the longitudinal position of the load does not matter here, and the hatch cover, deckhouse and bulwarks are not counted as buoyant. The forward half of the hull is drawn translucent to show the inside; nothing is exaggerated in scale.",
 r"船体は一般的なコースターの形（垂線間長 80 m、幅 13.6 m、深さ 7.2 m、方形係数 0.80）で、特定の船ではありません。流体静力学は、33 断面の多角形の断面について厳密に計算しています。トリムは 0 に固定しているので、ここでは荷の前後方向の位置は効きません。ハッチカバー、甲板室、ブルワークは浮力に数えていません。船体の前半分は、内部が見えるように半透明で描いています。縮尺の誇張はありません。",
 'Why does a slack tank reduce stability even though the liquid does not change the ship’s weight?','液面が自由なタンクは船の重さを変えないのに、なぜ復原性を下げるのですか？',
 r"When the ship heels, the liquid runs to the low side and its centroid moves outboard, in the same direction as the heel. Its weight then adds a heeling moment, exactly as if G had been raised by \(\rho_l\,i/(\rho\nabla)\).",
 r"船が傾くと液体は低い側へ流れ、その図心は傾きと同じ向きに外側へ移ります。すると液体の重さが傾斜モーメントを加え、G を \(\rho_l\,i/(\rho\nabla)\) だけ上げたのとまったく同じになります。",
 [p('w',r'Deck load \(w\) (t)',r'甲板の荷 \(w\)（t）',0,120,5,60),p('yL',r'Load offset \(y_L\) (m)',r'荷のずれ \(y_L\)（m）',-5.5,5.5,0.1,-4),c('tank','Ballast tank','バラストタンク',0,1,1,1,[['held still','固定'],['free to move','自由に動く']])]),
L('ship-gz-curve','2. The GZ curve and the stability criteria','2. GZ 曲線と復原性基準',
 r"""The metacenter answers only one question, whether the upright ship is stable. To know how much it can take, follow the righting arm to large angles. For each heel the waterline is moved until the displaced volume is unchanged, the new center of buoyancy is found, and \(GZ=KN(\varphi)-KG\sin\varphi\), where the cross curve \(KN\) depends only on the hull and the displacement and \(KG\) only on the loading.

Try: Raise G with the handle and watch the whole curve sink by \(\Delta KG\sin\varphi\); change the draft and watch the deck edge angle and the shape of the curve change with it.

At first \(GZ\) rises along the tangent \(GM\,\varphi\). While the sides are vertical, the wedges that go in and out are triangles and the wall-sided formula \(GZ=\sin\varphi\,(GM+\tfrac12BM\tan^2\varphi)\) holds (exactly for a prismatic hull, very nearly for this one), and it curves upward, a ship gets stiffer as it heels. Then the deck edge goes under, the waterplane narrows, and \(GZ\) reaches a maximum and falls, crossing zero at the angle of vanishing stability: beyond it the ship capsizes by itself.

The area under the curve, \(\int GZ\,d\varphi\) in meter radians, times the displacement, is the work needed to heel the ship that far, its dynamic stability. Because ships are lost to energy rather than to static forces, the International Maritime Organization's Intact Stability Code (2008) sets its general criteria on this curve: at least 0.055 m rad of area up to \(30^\circ\), 0.090 up to \(40^\circ\) and 0.030 between them, a righting arm of at least 0.20 m at \(30^\circ\) or more, a maximum at no less than \(25^\circ\), and an initial \(GM\) of at least 0.15 m.""",
 r"""メタセンターが答えるのは、直立した船が安定かどうかという一つの問いだけです。どこまで耐えられるかを知るには、復原てこを大きな角度まで追います。各傾斜角で、排水容積が変わらないように水線を動かし、新しい浮心を求めると、\(GZ=KN(\varphi)-KG\sin\varphi\) となります。ここで復原力交差曲線 \(KN\) は船体と排水量だけで、\(KG\) は積み方だけで決まります。

試す：ハンドルで G を上げると、曲線全体が \(\Delta KG\sin\varphi\) だけ沈む様子が見えます。喫水を変えると、甲板の縁の角度と曲線の形がそれに伴って変わります。

最初、\(GZ\) は接線 \(GM\,\varphi\) に沿って増えます。舷側が垂直な間は、出入りするくさびは三角形で、公式 \(GZ=\sin\varphi\,(GM+\tfrac12BM\tan^2\varphi)\) が成り立ち（角柱形の船体では厳密に、この船ではほぼ正確に）、曲線は上へ反ります。船は傾くほど硬くなるのです。やがて甲板の縁が水に入り、水線面が狭くなり、\(GZ\) は最大に達して減少し、復原力消失角で 0 を横切ります。その先では、船はひとりでに転覆します。

曲線の下の面積 \(\int GZ\,d\varphi\)（メートル・ラジアン）に排水量を掛けたものが、船をそこまで傾けるのに必要な仕事、すなわち動的復原性です。船は静的な力ではなくエネルギーによって失われるので、国際海事機関の非損傷時復原性コード（2008 年）は、一般基準をこの曲線の上に定めています。\(30^\circ\) までの面積が 0.055 m rad 以上、\(40^\circ\) までが 0.090 以上、その間が 0.030 以上、\(30^\circ\) 以上で復原てこが 0.20 m 以上、最大値の角度が \(25^\circ\) 以上、そして初期の \(GM\) が 0.15 m 以上です。""",
 [('Righting arm','復原てこ',r"GZ(\varphi)=KN(\varphi)-KG\sin\varphi"),
  ('While the sides are vertical','舷側が垂直な間',r"\begin{aligned}&GZ_{\rm wall}=\sin\varphi\Bigl(GM+\tfrac12BM\tan^2\varphi\Bigr)\\&(\varphi<\varphi_{\rm deck})\end{aligned}"),
  ('Energy to heel the ship','傾けるためのエネルギー',r"e(\varphi)=\int_0^{\varphi}GZ\,d\theta"),
  ('Deck edge angle','甲板の縁の角度',r"\tan\varphi_{\rm deck}=\frac{D-T}{B/2}")],
 r"At the design draft of 5 m (4451 t), KB = 2.569 m and BM = 2.820 m, so KM = 5.389 m; with KG = 4.60 m, GM = 0.789 m. At \(15^\circ\) the wall-sided formula gives \(\sin15^\circ(0.789+1.410\tan^215^\circ)=0.230\) m against the exact 0.232 m. The deck edge goes under at \(\arctan(2.2/6.8)=17.9^\circ\); after that the formula overshoots (0.629 m at \(30^\circ\) against 0.395 m). \(GZ\) peaks at 0.395 m near \(29^\circ\) and vanishes at \(56.9^\circ\); the areas are 0.119, 0.183 and 0.065 m rad, all criteria pass. Raise G to 5.20 m and GM is still 0.189 m, above the 0.15 m minimum, yet the maximum \(GZ\) drops to 0.134 m at \(23^\circ\), the area to \(30^\circ\) to 0.039 m rad and the vanishing angle to \(36.8^\circ\): five of the six criteria fail.",
 r"設計喫水 5 m（4451 t）では KB = 2.569 m、BM = 2.820 m なので KM = 5.389 m です。KG = 4.60 m なら GM = 0.789 m です。\(15^\circ\) では、舷側が垂直な場合の公式は \(\sin15^\circ(0.789+1.410\tan^215^\circ)=0.230\) m を与え、厳密な値は 0.232 m です。甲板の縁は \(\arctan(2.2/6.8)=17.9^\circ\) で水に入り、その後は公式が大きすぎる値を与えます（\(30^\circ\) で 0.629 m、厳密には 0.395 m）。\(GZ\) は \(29^\circ\) 付近で 0.395 m の最大となり、\(56.9^\circ\) で消失します。面積は 0.119、0.183、0.065 m rad で、すべての基準を満たします。G を 5.20 m に上げると、GM はまだ 0.189 m で最小値 0.15 m を上回りますが、\(GZ\) の最大値は \(23^\circ\) で 0.134 m に、\(30^\circ\) までの面積は 0.039 m rad に、消失角は \(36.8^\circ\) に下がり、6 つの基準のうち 5 つを満たさなくなります。",
 r"The curve is for the intact hull with the ship free to sink but not to trim, in calm water, with no liquids moving and no openings flooding; real stability booklets also check the angle at which a vent or door first goes under, the weather criterion for wind and rolling, and damaged conditions. The superstructure is not counted as buoyant, which is conservative. Areas are in meter radians, as the code states them.",
 r"この曲線は、船が沈下はできてもトリムはしない非損傷の船体について、静水中で、液体が動かず、開口部から浸水しない場合のものです。実際の復原性資料では、通風筒や扉が最初に水に入る角度、風と横揺れについての気象基準、損傷時の状態も確かめます。上部構造は浮力に数えていないので、安全側の評価です。面積は、コードの記述どおりメートル・ラジアンで表しています。",
 'Why can a ship with a positive GM still fail the stability criteria?','GM が正の船でも復原性基準を満たさないことがあるのはなぜですか？',
 r"GM describes only the slope of the GZ curve at zero heel. With G high, the curve rises slowly, peaks early and low, and vanishes at a modest angle, so the area under it, the energy needed to capsize the ship, can be far too small.",
 r"GM は、傾斜 0 での GZ 曲線の傾きしか表しません。G が高いと、曲線はゆっくり上がり、早く低いところで最大となり、それほど大きくない角度で消えるので、その下の面積、つまり船を転覆させるのに必要なエネルギーが小さすぎることがあります。",
 [p('T',r'Draft \(T\) (m)',r'喫水 \(T\)（m）',3,6.2,0.1,5),p('KG',r'Center of gravity \(KG\) (m)',r'重心の高さ \(KG\)（m）',3.5,7,0.05,4.6),p('phi',r'Heel \(\varphi\) (°)',r'横傾斜 \(\varphi\)（°）',0,80,1,30)]),
L('ship-roll','3. Rolling in a beam sea','3. 横波の中の横揺れ',
 r"""A ship disturbed from upright rolls like a pendulum. Its restoring moment is \(\Delta\,GZ\approx\Delta\,GM\,\varphi\) and its inertia about the roll axis is \(\Delta k^2/g\), with the gyradius \(k\) typically 0.35 to 0.40 of the beam, so the natural period is \(T_n=2\pi k/\sqrt{g\,GM}\).

Try: Bring the wave period close to the ship's own rolling period and watch the roll build up.

Masters use the formula backwards: timing the roll in harbor gives GM. A stiff ship with a large GM rolls fast and hard enough to break cargo loose and injure crew; a tender one rolls slowly, which is comfortable but leaves less margin.

In a beam sea the water surface tilts back and forth with slope \(\alpha(t)=\alpha_0\sin\omega t\), and a ship small compared with the waves tries to stay perpendicular to it, so the righting moment acts on \(\varphi-\alpha\). That is a driven oscillator. Far from resonance the ship follows the waves meekly or barely notices them; when the wave period is close to \(T_n\) each wave pushes in step and the amplitude builds until damping balances the input, to about \(\alpha_0/2\zeta\).

Roll damping of a bare hull is small, a damping ratio \(\zeta\) of only a few percent, because a smooth hull rolling sheds little energy into waves and friction. Bilge keels, long fins at the turn of the bilge, shed vortices and multiply it. The simulation integrates the full nonlinear equation with the ship's own \(GZ\) curve, so a large roll softens as GZ flattens, and a big enough one runs past the angle of vanishing stability.""",
 r"""直立から乱された船は、振り子のように横揺れします。復原モーメントは \(\Delta\,GZ\approx\Delta\,GM\,\varphi\)、横揺れ軸まわりの慣性は \(\Delta k^2/g\) で、回転半径 \(k\) は典型的に船幅の 0.35 から 0.40 倍なので、固有周期は \(T_n=2\pi k/\sqrt{g\,GM}\) です。

試す：波の周期を船自身の横揺れの周期に近づけて、横揺れが大きくなっていく様子を見てください。

船長はこの公式を逆向きに使います。港で横揺れの周期を測れば GM がわかるのです。GM の大きい硬い船は、貨物を緩ませ乗組員をけがさせるほど速く激しく揺れます。柔らかい船はゆっくり揺れて快適ですが、余裕は小さくなります。

横波の中では水面の傾斜が \(\alpha(t)=\alpha_0\sin\omega t\) で前後に揺れ、波に比べて小さい船は水面に垂直であろうとするので、復原モーメントは \(\varphi-\alpha\) に対してはたらきます。これは強制振動子です。共振から遠ければ、船はおとなしく波に従うか、ほとんど気づきません。波の周期が \(T_n\) に近いと、どの波も歩調を合わせて押し、減衰が入力とつり合うまで、およそ \(\alpha_0/2\zeta\) まで振幅が大きくなります。

滑らかな船体の横揺れは、波や摩擦にほとんどエネルギーを失わないので、裸殻の減衰は小さく、減衰比 \(\zeta\) は数パーセントにすぎません。ビルジの湾曲部につける細長いひれ、ビルジキールは渦を放ち、減衰を何倍にもします。シミュレーションでは船自身の \(GZ\) 曲線を使って非線形の方程式をそのまま積分するので、大きな横揺れは GZ が平らになるにつれて柔らかくなり、十分に大きければ復原力消失角を越えてしまいます。""",
 [('Rolling motion','横揺れの運動',r"\begin{aligned}&\frac{\Delta k^2}{g}\,\ddot\varphi+2\zeta\omega_n\frac{\Delta k^2}{g}\,\dot\varphi\\&\quad{}+\Delta\,GZ(\varphi-\alpha)=0\end{aligned}"),
  ('Natural period','固有周期',r"T_n=\frac{2\pi k}{\sqrt{g\,GM}}"),
  ('Response to the waves','波への応答',r"\begin{aligned}\frac{\varphi_a}{\alpha_0}&=\frac{1}{\sqrt{(1-r^2)^2+(2\zeta r)^2}}\\r&=\frac{T_n}{T_w}\end{aligned}")],
 r"With KG = 4.60 m, GM = 0.789 m and \(k=0.38\times13.6=5.17\) m, so \(T_n=2\pi\times5.17/\sqrt{9.81\times0.789}=11.67\) s. Waves of period 12 s are 225 m long; with a maximum slope of \(2^\circ\) the linear theory predicts a steady roll of \(23.0^\circ\) on the bare hull (\(\zeta=0.035\)) and \(10.9^\circ\) with bilge keels (\(\zeta=0.09\)). The nonlinear simulation gives \(15.3^\circ\) and \(10.5^\circ\): at large angles the GZ curve bends over, the ship's period lengthens and it detunes itself from the waves. In 7 s waves the same slope produces only about \(1.2^\circ\).",
 r"KG = 4.60 m のとき GM = 0.789 m、\(k=0.38\times13.6=5.17\) m なので、\(T_n=2\pi\times5.17/\sqrt{9.81\times0.789}=11.67\) s です。周期 12 s の波の波長は 225 m で、最大傾斜が \(2^\circ\) なら、線形理論は裸殻（\(\zeta=0.035\)）で \(23.0^\circ\)、ビルジキールつき（\(\zeta=0.09\)）で \(10.9^\circ\) の定常な横揺れを予測します。非線形のシミュレーションでは \(15.3^\circ\) と \(10.5^\circ\) です。大きな角度では GZ 曲線が曲がり、船の周期が長くなり、船は自ら波との同調を外します。周期 7 s の波では、同じ傾斜でも約 \(1.2^\circ\) しか揺れません。",
 r"This is the classic one-degree-of-freedom roll model: the ship is small compared with the wavelength, the waves act only through the slope of the surface, added inertia is folded into \(k\), and damping is a constant linear ratio, whereas real roll damping grows with amplitude and forward speed. The ship in the picture rides the surface and is drawn with the waves to scale; its sway and heave are not modeled. Parametric rolling in head seas is a different mechanism and is not shown.",
 r"これは古典的な 1 自由度の横揺れモデルです。船は波長に比べて小さく、波は水面の傾斜を通してのみはたらき、付加慣性は \(k\) に含め、減衰は一定の線形の比としています。実際の横揺れの減衰は、振幅や前進速度とともに大きくなります。図の船は水面に乗っていて、波と同じ縮尺で描いていますが、左右揺れと上下揺れはモデルに含めていません。向かい波でのパラメトリック横揺れは別の機構で、ここでは示していません。",
 'How can a master estimate GM without any calculation?','船長は計算なしに GM をどのように見積もれますか？',
 r"By timing the roll period in calm water and using \(GM=(2\pi k/T_n)^2/g\) with \(k\approx0.38B\): a short period means a large GM, a long one a small GM.",
 r"静かな水面で横揺れの周期を測り、\(k\approx0.38B\) として \(GM=(2\pi k/T_n)^2/g\) を使います。周期が短ければ GM は大きく、長ければ小さいということです。",
 [p('KG',r'Center of gravity \(KG\) (m)',r'重心の高さ \(KG\)（m）',3.8,5.3,0.05,4.6),p('Tw',r'Wave period \(T_w\) (s)',r'波の周期 \(T_w\)（s）',4,24,0.5,12),p('a0',r'Wave slope \(\alpha_0\) (°)',r'波の傾斜 \(\alpha_0\)（°）',0.5,6,0.5,2),c('keels','Bilge keels','ビルジキール',0,1,1,0,[['none','なし'],['fitted','あり']])])])
