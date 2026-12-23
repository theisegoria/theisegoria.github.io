# Addition by hand: gears and mechanisms (exec'd by build.py after batch-six.py).
extra_sources['gear-train']=('Donald de Carle · Practical Watch Repairing, ch. 5, The train (NAG Press, 3rd ed. 1969)','https://archive.org/details/practicalwatchre0000deca')
extra_sources['epicyclic']=('Robert Willis · Principles of Mechanism, ch. 15 (Longmans, 2nd ed. 1870)','https://archive.org/details/principlesofmech00williala')
extra_seealso['gears-mechanisms']=[('/automatic-movement/','Inside an automatic chronograph','自動巻きクロノグラフの内部'),('/tourbillon/','Inside a flying tourbillon','フライング・トゥールビヨンの内側'),('/perpetual-calendar/','Inside a perpetual calendar','永久カレンダーの内側'),('/watch-mechanisms/','The mechanical watch: interactive atlas','機械式時計：対話的アトラス','/watch-mechanisms/ja/'),('/carrera-panda/','Carrera Panda: an interactive study','カレラ・パンダ：対話的な研究'),('/quartz-lab/','Inside a quartz watch','クォーツ時計の内部')]
add_expansion('gears-mechanisms','Gears and mechanisms: transmitting motion exactly','歯車と機構：運動を正確に伝える','How toothed wheels pass on motion without a slip. The involute tooth profile keeps the speed ratio exactly constant while the contact slides along a straight line, even when the centers are pulled apart; a watch’s going train multiplies one turn of the barrel into thousands of turns of the escape wheel so that the fourth wheel turns exactly once a minute; and epicyclic gears, where axes themselves go round, give reductions, differentials and the tourbillon.','歯のついた車が滑らずに運動を伝える仕組みを扱います。インボリュート歯形は、接触点が直線に沿って滑る間も速度比をちょうど一定に保ち、中心距離を広げてもそれは変わりません。時計の輪列は香箱の一回転をがんぎ車の数千回転に増速し、四番車がちょうど毎分一回転するようにします。そして軸そのものが回る遊星歯車は、減速、差動装置、トゥールビヨンを生み出します。','engineering','Plane geometry, angular velocity and rigid bodies','平面幾何、角速度、剛体','Faydor Litvin and Alfonso Fuentes · Gear Geometry and Applied Theory, 2nd ed. (Cambridge University Press, 2004)','https://doi.org/10.1017/CBO9780511547126',[
L('involute-gearing','1. The involute: a constant ratio from a rolling string','1. インボリュート：ほどける糸がつくる一定の比',
 r"""Unwind a taut string from a circle, the base circle, and its end traces an involute. Two gears whose teeth are involutes of their base circles touch along a single straight line, the line of action, tangent to both base circles; the push is always along that line and it always crosses the line of centers at the same pitch point, so the speed ratio is exactly the ratio of the base radii at every instant. That is the fundamental law of gearing.

Try: Press Play and follow the gold contact points sliding along the line of action on the right.

Then pull the centers apart: the teeth get backlash and the pressure angle grows, but the ratio does not change at all, because the base circles did not. The contact ratio counts how many tooth pairs share the load on average; below 1 the mesh would lose contact.""",
 r"""張った糸を円、すなわち基礎円からほどくと、その端はインボリュートを描きます。歯がそれぞれの基礎円のインボリュートである二つの歯車は、両方の基礎円に接するただ一本の直線、作用線に沿って接します。押す力は常にその直線に沿い、その直線は常に中心線を同じピッチ点で横切るので、速度比はどの瞬間にも基礎円の半径の比にちょうど等しくなります。これが歯車の基本法則です。

試す：再生を押し、右の図で金色の接触点が作用線に沿って滑るのを追ってください。

次に中心を引き離してください。歯にバックラッシュが生じ圧力角は大きくなりますが、基礎円は変わらないので比はまったく変わりません。かみ合い率は平均して何組の歯が荷重を分担しているかを数えます。1 未満ではかみ合いが途切れます。""",
 [('Tooth curve','歯形曲線',r"\begin{aligned}&\text{involute: } (x,y)\\&\quad=r_b(\cos t+t\sin t,\ \sin t-t\cos t)\end{aligned}"),
  ('Speed ratio','速度比',r"i=\frac{\omega_1}{\omega_2}=\frac{r_{b2}}{r_{b1}}=\frac{z_2}{z_1}"),
  ('Moving the centers apart','中心距離の変化',r"a'\cos\alpha'=a_0\cos\alpha_0"),
  ('Contact ratio','かみ合い率',r"\varepsilon=\frac{\sqrt{r_{a1}^2-r_{b1}^2}+\sqrt{r_{a2}^2-r_{b2}^2}-a'\sin\alpha'}{\pi m\cos\alpha_0}")],
 r'Two gears of module \(m=1\) with \(z_1=18\), \(z_2=30\) and \(\alpha_0=20^\circ\) have pitch radii 9 and 15, base radii \(8.457\) and \(14.095\), tip radii 10 and 16, and center distance 24. The contact ratio is \((\sqrt{100-71.52}+\sqrt{256-198.67}-24\sin20^\circ)/(\pi\cos20^\circ)=(5.337+7.572-8.208)/2.952=1.59\): between one and two pairs of teeth are always in contact. Pull the centers apart by 0.3 and \(\cos\alpha^{\prime}=24\cos20^\circ/24.3\), so \(\alpha^{\prime}=21.9^\circ\), and \(\varepsilon\) drops to 1.31.',
 r'モジュール \(m=1\)、\(z_1=18\)、\(z_2=30\)、\(\alpha_0=20^\circ\) の二つの歯車は、ピッチ円半径 9 と 15、基礎円半径 \(8.457\) と \(14.095\)、歯先円半径 10 と 16、中心距離 24 をもちます。かみ合い率は \((\sqrt{100-71.52}+\sqrt{256-198.67}-24\sin20^\circ)/(\pi\cos20^\circ)=(5.337+7.572-8.208)/2.952=1.59\) で、常に一組から二組の歯が接しています。中心を 0.3 引き離すと \(\cos\alpha^{\prime}=24\cos20^\circ/24.3\) なので \(\alpha^{\prime}=21.9^\circ\) となり、\(\varepsilon\) は 1.31 に下がります。',
 r'Below about 17 teeth at \(20^\circ\) a standard involute pinion is undercut by the cutter that makes it; the drawing ignores this and draws the full profile. Watches mostly do not use involutes at all: their wheels drive tiny pinions of 6 to 12 leaves, where involutes would undercut badly, so watch trains use cycloid-derived ogival profiles that tolerate the small pinions and run with almost no friction on approach, at the price of a speed ratio that varies slightly within each tooth. The contact points are computed exactly from the involute geometry; the teeth are drawn without backlash at the standard center distance.',
 r'\(20^\circ\) では歯数がおよそ 17 未満の標準インボリュートの小歯車は、それを削る工具によって切り下げられます。図はこれを無視して完全な歯形を描いています。時計はほとんどインボリュートを使いません。時計の車は 6 から 12 枚の葉をもつ小さなかな（小歯車）を駆動し、そこではインボリュートはひどく切り下げられてしまうので、時計の輪列は小さなかなに耐え、かみ合い始めの摩擦がほとんどないサイクロイド由来の尖頭歯形を使います。代償は、一歯の中で速度比がわずかに変わることです。接触点はインボリュートの幾何から厳密に計算しています。歯は標準の中心距離でバックラッシュなしに描いています。',
 'Why does pulling the centers apart leave the speed ratio unchanged for involute gears?','インボリュート歯車では、中心を引き離しても速度比が変わらないのはなぜですか？',
 r'The common normal at the contact is always the internal tangent to the two base circles. It crosses the line of centers at a point dividing the center distance in the ratio of the base radii, \(r_{b1}:r_{b2}\), by similar triangles, whatever the center distance is. The speed ratio equals the inverse ratio of the distances from that point to the centers, so it is \(r_{b2}/r_{b1}\), fixed by the base circles alone. Moving the centers only tilts the tangent line, which is the change in pressure angle, and shifts which part of each tooth touches.',
 r'接触点での共通法線は常に二つの基礎円の内部共通接線です。相似な三角形により、それは中心距離がいくらであっても、中心線を基礎円の半径の比 \(r_{b1}:r_{b2}\) に分ける点で横切ります。速度比はその点から各中心までの距離の逆比に等しいので \(r_{b2}/r_{b1}\) で、基礎円だけで決まります。中心を動かしても、接線が傾く、つまり圧力角が変わることと、各歯のどの部分が接するかがずれることだけが起こります。',
 [p('z1','Teeth on the driving gear z₁','駆動歯車の歯数 z₁',12,40,1,18),p('z2','Teeth on the driven gear z₂','被動歯車の歯数 z₂',12,60,1,30),c('alpha','Pressure angle α₀','圧力角 α₀',0,2,1,1,[['14.5°','14.5°'],['20°','20°'],['25°','25°']]),p('da','Centers pulled apart by Δa (modules)','中心距離の増加 Δa（モジュール）',0,0.6,0.02,0)]),
L('gear-train','2. The going train of a watch','2. 時計の輪列',
 r"""The mainspring barrel turns about once every seven hours; the escape wheel, at the other end of the train, several times a minute. In between, each wheel drives the pinion of the next, and each mesh multiplies the speed by the number of teeth on the wheel divided by the leaves on the pinion.

Try: Change the beat rate or the escapement’s tooth counts and read whether the seconds hand still keeps time.

The center wheel must turn once an hour to carry the minute hand and the fourth wheel once a minute to carry the seconds hand, so the escape end of the train is fixed by the balance: the escape wheel advances one tooth per oscillation. The animation runs at real speed or faster; the escape wheel moves in steps, half a tooth per beat.""",
 r"""主ぜんまいの香箱はおよそ七時間に一回転し、輪列の反対の端にあるがんぎ車は毎分数回転します。その間で、各車は次の車のかなを駆動し、各かみ合いは速度を車の歯数をかなの葉数で割った倍率だけ増します。

試す：振動数や脱進機の歯数を変えて、秒針がまだ正しく時を刻むかどうかを読んでください。

分針を運ぶために二番車はちょうど毎時一回転、秒針を運ぶために四番車は毎分一回転しなければならないので、輪列のがんぎ側の端はてんぷによって決まります。がんぎ車は一振動ごとに一歯進むのです。アニメーションは実際の速さかそれより速く動きます。がんぎ車は一振動の半分ごとに半歯ずつ、段階的に動きます。""",
 [('Escape wheel','がんぎ車',r"\omega_{\rm esc}=\frac{f}{z_{\rm esc}}\ \mathrm{rev/s}"),
  ('Speeds along the train','輪列の各車の速さ',r"\begin{aligned}\omega_4&=\omega_{\rm esc}\frac{p_{\rm esc}}{z_4}\\\omega_3&=\omega_4\frac{p_4}{z_3}\\\omega_2&=\omega_3\frac{p_3}{z_2}\\\omega_{\rm barrel}&=\omega_2\frac{p_2}{z_{\rm barrel}}\end{aligned}"),
  ('Seconds hand','秒針',r"T_4=\frac{z_{\rm esc}z_4}{f\,p_{\rm esc}}=60\ \mathrm s")],
 r'At 28,800 vph the balance makes \(f=4\) oscillations a second, so a 20-tooth escape wheel turns at \(4/20=0.2\) rev/s. An 8-leaf escape pinion driven by a 96-tooth fourth wheel gives \(T_4=20\times96/(4\times8)=60\ \mathrm s\). The third and center meshes, \(75/10\) and \(80/10\), multiply by 60, so the center wheel turns once an hour, and a barrel of 84 teeth on a 12-leaf center pinion turns once in 7 h: six and a half barrel turns give 45.5 h of power reserve.',
 r'28,800 振動/時ではてんぷは毎秒 \(f=4\) 回振動するので、20 歯のがんぎ車は毎秒 \(4/20=0.2\) 回転します。96 歯の四番車に駆動される 8 葉のがんぎかなは \(T_4=20\times96/(4\times8)=60\ \mathrm s\) を与えます。三番と二番のかみ合い \(75/10\) と \(80/10\) で 60 倍になるので二番車は毎時一回転し、12 葉の二番かなにかみ合う 84 歯の香箱は 7 時間に一回転します。香箱が六回転半すれば 45.5 時間のパワーリザーブです。',
 r'The tooth counts here are illustrative, chosen to satisfy the constraints, not those of a particular calibre; real trains vary. The seconds hand keeps time only if \(z_{\rm esc}z_4/(f\,p_{\rm esc})\) is exactly 60, and the minute hand only if the whole train multiplies to 3600; an integer mismatch cannot be regulated away, because the regulator changes the balance frequency, which would put the seconds hand right only by making the watch run fast or slow. The barrel’s torque also falls as the spring unwinds, which lowers the amplitude and, through the escapement error of the Airy experiment, the rate.',
 r'ここでの歯数は制約を満たすように選んだ例示であって、特定のキャリバーのものではありません。現実の輪列はさまざまです。秒針が正しく時を刻むのは \(z_{\rm esc}z_4/(f\,p_{\rm esc})\) がちょうど 60 のときだけで、分針は輪列全体の倍率が 3600 のときだけです。整数のずれは緩急で取り除けません。緩急針はてんぷの振動数を変えるので、秒針を合わせると時計全体が進むか遅れるかになるからです。また香箱のトルクはぜんまいがほどけるにつれて下がり、振り角を下げ、エアリーの実験の脱進機誤差を通して歩度を変えます。',
 'Why does the escape wheel advance one tooth per oscillation, not per beat?','がんぎ車が一振動の半分ごとではなく一振動ごとに一歯進むのはなぜですか？',
 r'The pallet fork has two pallet stones, entry and exit. On one beat the entry stone releases a tooth and the wheel moves until the exit stone catches the next tooth; on the following beat, in the other direction of swing, the exit stone releases and the entry stone catches. The two locks are half a tooth pitch apart around the wheel, so each beat is half a tooth and a full oscillation, two beats, is one tooth.',
 r'アンクルには入りつめと出つめの二つのつめ石があります。一つの振動の半分で入りつめが歯を解放し、車は出つめが次の歯を捕らえるまで動きます。反対向きに振れる次の半分では、出つめが解放して入りつめが捕らえます。二つの錠止は車の周りで半歯ピッチ離れているので、各半振動は半歯、二回の半振動からなる一振動で一歯です。',
 [c('vph','Beat rate','振動数',0,4,1,3,[['18,000 vph','18,000 振動/時'],['21,600 vph','21,600 振動/時'],['25,200 vph','25,200 振動/時'],['28,800 vph','28,800 振動/時'],['36,000 vph','36,000 振動/時']]),p('ze','Escape wheel teeth','がんぎ車の歯数',12,24,1,20),p('pe','Escape pinion leaves','がんぎかなの葉数',6,12,1,8),p('z4','Fourth wheel teeth','四番車の歯数',60,120,1,96),p('turns','Barrel turns when fully wound','全巻き時の香箱の回転数',4,10,0.5,6.5),c('speed','Animation speed','アニメーションの速さ',0,2,1,0,[['real time','実時間'],['×60','×60'],['×3600','×3600']])]),
L('epicyclic','3. Epicyclic gears and the tourbillon','3. 遊星歯車とトゥールビヨン',
 r"""In an epicyclic train the planets’ axles are carried round by an arm, the carrier, while they mesh with a central sun and an outer ring. Relative to the carrier it is an ordinary gear train, which is Willis’s trick: subtract the carrier’s rotation from everything, apply the tooth ratio, add it back.

Try: Fix the ring, then the carrier, then the sun, and compare how the other parts turn.

Fix the ring and drive the sun and the carrier creeps round, a large reduction in a small space; fix the carrier and the ring turns backwards; fix the sun and drive the carrier, and each planet spins faster than the carrier turns.

The last case is the tourbillon: the whole escapement is mounted in a cage that turns once a minute, its escape pinion rolling round a fixed wheel, so the balance takes every vertical position in turn. On the right, the velocity diagram: across each planet the speed varies linearly, from the sun’s pitch speed to the ring’s.""",
 r"""遊星歯車列では、遊星の軸が腕、すなわちキャリアによって運ばれながら、中央の太陽歯車と外側の内歯車とかみ合います。キャリアに対しては普通の歯車列で、それがウィリスの工夫です。すべてからキャリアの回転を引き、歯数比を当てはめ、また足すのです。

試す：内歯車、キャリア、太陽歯車を順に固定し、残りの部品の回り方を比べてください。

内歯車を固定して太陽を駆動すると、キャリアはゆっくり回り、小さな空間で大きな減速が得られます。キャリアを固定すると内歯車は逆向きに回ります。太陽を固定してキャリアを駆動すると、各遊星はキャリアが回るより速く自転します。

最後の場合がトゥールビヨンです。脱進機全体が毎分一回転するかごに載り、そのがんぎかなが固定された車の周りを転がるので、てんぷはすべての縦姿勢を順にとります。右は速度線図で、各遊星を横切る速さは太陽のピッチ点の速さから内歯車の速さまで直線的に変わります。""",
 [('Sun and ring','太陽歯車と内歯車',r"\frac{\omega_s-\omega_c}{\omega_r-\omega_c}=-\frac{z_r}{z_s}"),
  ('Planet and sun','遊星歯車と太陽歯車',r"\frac{\omega_p-\omega_c}{\omega_s-\omega_c}=-\frac{z_s}{z_p}"),
  ('Tooth counts','歯数の関係',r"z_r=z_s+2z_p"),
  ('Assembly condition','組み立ての条件',r"\frac{z_s+z_r}{n}\in\mathbb Z\ \text{(equal spacing)}")],
 r'Sun 24, planets 18, ring 60. With the ring fixed, \(\omega_c/\omega_s=z_s/(z_s+z_r)=24/84=2/7\): seven turns of the sun give two of the carrier. With the carrier fixed, \(\omega_r/\omega_s=-24/60=-0.4\). With the sun fixed, \(\omega_c/\omega_r=60/84\). In a tourbillon with an 80-tooth fixed wheel and an 8-leaf escape pinion, a cage turning once a minute makes the pinion turn \(1+80/8=11\) times a minute absolutely, 10 times relative to the cage.',
 r'太陽 24、遊星 18、内歯車 60。内歯車を固定すると \(\omega_c/\omega_s=z_s/(z_s+z_r)=24/84=2/7\) で、太陽の七回転でキャリアが二回転します。キャリアを固定すると \(\omega_r/\omega_s=-24/60=-0.4\) です。太陽を固定すると \(\omega_c/\omega_r=60/84\) です。80 歯の固定車と 8 葉のがんぎかなをもつトゥールビヨンでは、毎分一回転するかごはかなを絶対的に毎分 \(1+80/8=11\) 回、かごに対して 10 回回します。',
 r'Equal spacing of \(n\) identical planets is possible only when \((z_s+z_r)/n\) is an integer; otherwise the teeth of the second planet would not line up with the sun and ring, and the readout flags it. A tourbillon averages out the vertical positional errors of the previous topic only while the watch stays in one vertical position; in the dial-up position, where a wristwatch spends much of the night, it does nothing, and the cage adds mass and inertia the mainspring must drive.',
 r'\(n\) 個の同じ遊星を等間隔に置けるのは \((z_s+z_r)/n\) が整数のときだけです。そうでないと二つ目の遊星の歯が太陽や内歯車とそろわず、表示はそれを知らせます。トゥールビヨンが前の話題の縦姿勢の誤差を平均化するのは、時計が一つの縦姿勢にとどまっている間だけです。腕時計が夜の多くを過ごす文字盤上の姿勢では何もせず、かごは主ぜんまいが駆動しなければならない質量と慣性を加えます。',
 'Why is the velocity across a planet a straight line?','遊星を横切る速度が直線になるのはなぜですか？',
 r'A planet is a rigid body moving in the plane, so at each instant it rotates about one point, its instantaneous center, and the speed of each point is proportional to its distance from that center. Along the diameter that joins the sun’s pitch point to the ring’s, the speeds therefore lie on a straight line through zero at the instantaneous center. With the ring fixed the instantaneous center is the ring’s pitch point and the planet rolls; the carrier’s speed, at the planet’s center, is the average of the two ends.',
 r'遊星は平面内を動く剛体なので、各瞬間にただ一点、瞬間中心の周りを回転し、各点の速さはその中心からの距離に比例します。したがって太陽のピッチ点と内歯車のピッチ点を結ぶ直径に沿って、速さは瞬間中心で 0 となる直線上に並びます。内歯車を固定すると瞬間中心は内歯車のピッチ点で、遊星は転がります。遊星の中心でのキャリアの速さは両端の平均です。',
 [p('zs','Sun teeth zₛ','太陽歯車の歯数 zₛ',12,40,1,24),p('zp','Planet teeth zₚ','遊星歯車の歯数 zₚ',8,30,1,18),c('n','Planets','遊星の数',3,4,1,3,[['3','3'],['4','4']]),c('fixed','Fixed member','固定する部材',0,3,1,0,[['ring fixed, sun drives','内歯車固定、太陽が駆動'],['carrier fixed, sun drives','キャリア固定、太陽が駆動'],['sun fixed, ring drives','太陽固定、内歯車が駆動'],['tourbillon: sun fixed, cage drives','トゥールビヨン：太陽固定、かごが駆動']])])])
