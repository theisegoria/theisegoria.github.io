# Addition by hand: momentum and collisions (exec'd by build.py). All three labs are 3D.
extra_sources['mc-hammer']=('R. P. Feynman, R. B. Leighton, M. Sands · The Feynman Lectures on Physics, Vol. I, ch. 18-1: The center of mass','https://www.feynmanlectures.caltech.edu/I_18.html')
add_expansion('momentum-collisions','Momentum and collisions: center of mass, elastic and inelastic','運動量と衝突：質量中心、弾性衝突と非弾性衝突',r"""Stand on a frozen pond and throw your heavy bag forward. You slide backward. Nothing pushed you except the bag, and it pushed you exactly as hard, and for exactly as long, as you pushed it. So whatever amount of motion the bag received in one direction, you received in the other.

That amount of motion is called momentum. It is mass times velocity, and it has a direction. A push that lasts for a while changes it by force times time. When two bodies push on each other, one gains what the other loses, and the sum stays the same.

This makes momentum the right tool for a collision. The forces in a crash are large, brief and hard to know. The total momentum before and after does not depend on them. If you know what came in, you already know a good part of what must come out.

It is not everything, though. Two gliders can bounce apart or stick together with the same total momentum. What differs is the kinetic energy that is left. A collision that loses none is called elastic. In every other collision some of it turns into heat, sound and dents.

The experiments throw a spinning hammer and follow its balance point, let two gliders meet on an air track, and send a cue ball past the middle of another ball.""",r"""凍った池の上に立って、重いかばんを前へ投げてみます。体は後ろへ滑ります。体を押したのはかばんだけで、かばんは、こちらが押したのとちょうど同じ強さで、ちょうど同じ時間だけ押し返してきました。だから、かばんが一方の向きに受け取った運動の量と同じだけ、体は反対向きに受け取ります。

この運動の量を運動量といいます。質量と速度の積で、向きをもちます。しばらく続く力は、力と時間の積だけ運動量を変えます。2 つの物体が押し合うとき、一方が得た分をもう一方が失うので、合計は変わりません。

だから、衝突を考えるには運動量が役に立ちます。衝突の力は大きく、一瞬で、くわしく知るのは困難です。しかし衝突の前後の運動量の合計は、その力によりません。入ってきたものがわかれば、出ていくもののかなりの部分がもうわかっています。

ただし、それだけですべては決まりません。2 台の滑走体は、合計の運動量が同じでも、はね返ることも、くっつくこともあります。違うのは残る運動エネルギーです。運動エネルギーがまったく失われない衝突を弾性衝突といいます。それ以外の衝突では、一部が熱や音やへこみに変わります。

ここでの実験では、回りながら飛ぶハンマーのつり合いの点を追い、エアトラックの上で 2 台の滑走体を衝突させ、手球を別の球の中心からずらして当てます。""",'physics','Speed, force and Newton\'s second law; kinetic energy; adding arrows','速さ、力、ニュートンの第 2 法則、運動エネルギー、矢印の足し算','R. P. Feynman, R. B. Leighton, M. Sands · The Feynman Lectures on Physics, Vol. I, ch. 10: Conservation of Momentum','https://www.feynmanlectures.caltech.edu/I_10.html',[
L('mc-hammer','1. The center of mass of a thrown hammer','1. 投げたハンマーの質量中心',
 r"""Throw a hammer so that it tumbles, and every part of it draws a complicated curve. Yet one point moves as simply as a thrown stone. It is the point where the hammer would balance on your finger.

Try: Slide through the flight and watch the gold ball. Then choose "slips off at the top" and see whether the gold ball notices.

To find the point, average the positions of all the parts, each weighted by its mass. For two parts it divides the line between them so that the heavier part is nearer. This is the center of mass. The momentum of the whole hammer is simply its total mass times the velocity of this point.

Now think of the forces. The wood pulls on the steel and the steel pulls on the wood, but these pulls come in equal and opposite pairs, so they cancel in the sum. Only the forces from outside are left. Here that is gravity, and so the center of mass falls along a parabola, whatever the hammer does around it.

The momentum graph shows the same thing in numbers. The head and the handle trade momentum all the time, and each curve wiggles. Their sum is a straight line that falls by \(mg\) every second.

If the head comes off, nothing outside has changed. Each piece flies on along its own parabola, and the center of mass of the two continues along the old one.""",
 r"""ハンマーを回しながら投げると、どの部分も複雑な曲線を描きます。それなのに、ただ 1 つの点だけは、投げた石と同じ単純な動きをします。指にのせたときにつり合う点です。

試す：時刻のスライダーを動かし、金色の玉を見てください。次に「頂点で抜ける」を選び、金色の玉に変化があるか確かめてください。

この点を求めるには、すべての部分の位置を、それぞれの質量で重みをつけて平均します。2 つの部分なら、その点は 2 つを結ぶ線を、重い方に近いところで分けます。これが質量中心です。ハンマー全体の運動量は、全体の質量にこの点の速度を掛けたものにほかなりません。

次に力を考えます。木は鋼を引き、鋼は木を引きますが、これらは大きさが等しく向きが反対の組になっているので、合計すると打ち消し合います。残るのは外からの力だけです。ここではそれは重力なので、ハンマーがそのまわりで何をしていても、質量中心は放物線を描いて落ちます。

運動量のグラフは、同じことを数で表したものです。頭と柄はたえず運動量をやり取りし、それぞれの曲線は波打ちます。合計は一直線で、毎秒 \(mg\) ずつ減ります。

頭が抜けても、外からの力は何も変わりません。それぞれの部分は自分の放物線を描いて飛び、2 つを合わせた質量中心は元の放物線をそのまま進みます。""",
 [('Center of mass','質量中心',r"\mathbf r_c=\frac{m_1\mathbf r_1+m_2\mathbf r_2}{m_1+m_2}"),
  ('Total momentum','運動量の合計',r"\mathbf P=m_1\mathbf v_1+m_2\mathbf v_2=m\,\mathbf v_c"),
  ('Only outside forces count','外からの力だけが効く',r"\frac{d\mathbf P}{dt}=\mathbf F_{\text{outside}}"),
  ('In flight','飛んでいる間',r"\mathbf r_c(t)=\mathbf r_0+\mathbf v_0t+\tfrac12\mathbf g\,t^2")],
 r"The handle has a mass of \(0.119\) kg, with its own center \(14.0\) cm from its end. The steel head has \(0.6\) kg and sits \(31.2\) cm from the end. The center of mass lies \((0.119\cdot14.0+0.6\cdot31.2)/0.719=28.4\) cm from the end, close under the head. Thrown at \(4.5\ \mathrm{m/s}\), \(60^\circ\) above the horizontal, it starts with an upward velocity of \(3.90\ \mathrm{m/s}\). It is back at its starting height after \(2\cdot3.90/9.81=0.79\) s.",
 r"柄の質量は \(0.119\) kg で、柄だけの中心は端から \(14.0\) cm です。鋼の頭は \(0.6\) kg で、端から \(31.2\) cm のところにあります。質量中心は端から \((0.119\cdot14.0+0.6\cdot31.2)/0.719=28.4\) cm、頭のすぐ近くです。水平から \(60^\circ\) 上向きに \(4.5\ \mathrm{m/s}\) で投げると、はじめの上向きの速度は \(3.90\ \mathrm{m/s}\) です。元の高さに戻るのは \(2\cdot3.90/9.81=0.79\) 秒後です。",
 r"The center of mass need not lie inside the material: for a ring it is the empty middle. The parabola holds as long as gravity is the only outside force. Air resistance is left out here, which is fair for a hammer and wrong for a sheet of paper. The hammer turns about the axis square to handle and head, the one with the largest moment of inertia, because about that axis the spin is steady. If one piece lands first, the ground pushes on it, and the common center of mass leaves the old parabola.",
 r"質量中心は、材料の中にあるとは限りません。輪の質量中心は、何もない真ん中です。放物線になるのは、外からの力が重力だけのときです。ここでは空気抵抗を無視しています。ハンマーならよい近似ですが、紙には当てはまりません。ハンマーは柄にも頭にも垂直な軸のまわりに回っています。慣性モーメントが最大の軸で、このときの回転は安定です。先に一方が着地すると地面がそれを押すので、共通の質量中心は元の放物線から外れます。",
 'The head slips off in flight. Why does the center of mass not change its path?','飛んでいる間に頭が抜けても、質量中心の道筋が変わらないのはなぜですか？',
 r"The forces between head and handle are equal and opposite, so they add nothing to the total momentum. Gravity still pulls on both pieces with \(mg\) in total, so the center of mass keeps the same acceleration and the same velocity.",
 r"頭と柄が及ぼし合う力は大きさが等しく向きが反対なので、運動量の合計を変えません。重力は 2 つを合わせてこれまでどおり \(mg\) で引くので、質量中心の加速度も速度も変わりません。",
 [p('t','Moment of the flight','飛んでいる間の時点',0,1,.01,.42),p('spin','Spin (turns per second)','回転（1 秒あたりの回転数）',0,3,.25,2),p('M','Mass of the head (kg)','頭の質量 (kg)',.2,1,.05,.6),['brk','The head','ハンマーの頭',0,1,1,0,[['stays on','抜けない'],['slips off at the top','頂点で抜ける']]]]),
L('mc-track','2. Head-on: from bouncing to sticking','2. 正面衝突：はね返りからくっつきまで',
 r"""An air track blows air through rows of small holes, so its gliders float and hardly any friction is left. Let one glider run into another and look closely at the few hundredths of a second in which they touch.

Try: Lower \(e\) from \(1\) to \(0\) and compare the two graphs. One of the totals never changes.

While the bumpers are squeezed, each glider pushes on the other with the same force. The blue momentum curve falls by exactly as much as the orange one rises. The sum is a horizontal line at every moment of the contact, for a spring and for a lump of clay alike.

Kinetic energy behaves differently. It always drops while the bumpers are being squeezed. At the moment of greatest compression both gliders move at the same velocity, that of the center of mass. A good spring then gives all the energy back. Clay gives nothing back, and the gliders stay together.

The number \(e\) says how much of the closing speed returns as separating speed. It is called the coefficient of restitution: \(1\) for a perfectly elastic collision, \(0\) when the bodies stick. Together with the total momentum it settles both final velocities.

The dashed line in the energy graph can never be crossed. That energy belongs to the motion of the center of mass, which no force between the gliders can touch. Only the rest can turn into heat, and it is all lost when \(e=0\).""",
 r"""エアトラックは、小さな穴の列から空気を吹き出して滑走体を浮かせるので、摩擦がほとんどありません。1 台をもう 1 台にぶつけ、触れ合っている百分の数秒間をくわしく見てみます。

試す：\(e\) を \(1\) から \(0\) へ下げ、2 つのグラフを比べてください。合計の一方は決して変わりません。

バンパーが縮んでいる間、2 台は同じ大きさの力で押し合います。青い運動量の曲線が下がる分だけ、橙色の曲線が上がります。だから合計は、触れているどの瞬間にも水平な直線です。ばねでも粘土のかたまりでも同じです。

運動エネルギーは違います。バンパーが縮んでいく間は必ず減ります。最も縮んだ瞬間、2 台は同じ速度、つまり質量中心の速度で動いています。そのあと、よいばねはエネルギーをすべて返します。粘土は何も返さず、2 台はくっついたままです。

近づく速さのうち、どれだけが離れる速さとして戻るかを表す数が \(e\) で、反発係数といいます。完全な弾性衝突なら \(1\)、くっつくなら \(0\) です。運動量の合計とこの数とで、衝突後の 2 つの速度が決まります。

エネルギーのグラフの破線を下回ることはありません。それは質量中心の運動がもつエネルギーで、滑走体どうしの力では変えられないからです。熱になりうるのは残りの部分だけで、\(e=0\) ならそのすべてが失われます。""",
 [('Momentum','運動量',r"m_1u_1+m_2u_2=m_1v_1+m_2v_2"),
  ('Coefficient of restitution','反発係数',r"v_2-v_1=e\,(u_1-u_2)"),
  ('Velocity of the center of mass','質量中心の速度',r"V=\frac{m_1u_1+m_2u_2}{m_1+m_2}"),
  ('Final velocities','衝突後の速度',r"\begin{aligned}v_1&=V-\frac{m_2\,e\,(u_1-u_2)}{m_1+m_2}\\v_2&=V+\frac{m_1\,e\,(u_1-u_2)}{m_1+m_2}\end{aligned}"),
  ('Energy lost','失われるエネルギー',r"Q=\frac{1-e^2}{2}\,\frac{m_1m_2}{m_1+m_2}(u_1-u_2)^2")],
 r"A glider of \(0.2\) kg runs at \(0.8\ \mathrm{m/s}\) into one of \(0.4\) kg at rest. The total momentum is \(0.16\ \mathrm{kg\,m/s}\), so \(V=0.16/0.6=0.267\ \mathrm{m/s}\). With \(e=1\) the velocities become \(v_1=0.267-\tfrac23\cdot0.8=-0.267\) and \(v_2=0.267+\tfrac13\cdot0.8=0.533\ \mathrm{m/s}\): the light glider bounces back. Both before and after, the kinetic energy is \(64\) mJ. With \(e=0\) both move on at \(0.267\ \mathrm{m/s}\) and only \(21.3\) mJ are left.",
 r"\(0.2\) kg の滑走体が \(0.8\ \mathrm{m/s}\) で、止まっている \(0.4\) kg の滑走体に当たります。運動量の合計は \(0.16\ \mathrm{kg\,m/s}\) なので、\(V=0.16/0.6=0.267\ \mathrm{m/s}\) です。\(e=1\) なら、\(v_1=0.267-\tfrac23\cdot0.8=-0.267\)、\(v_2=0.267+\tfrac13\cdot0.8=0.533\ \mathrm{m/s}\) となり、軽い方がはね返ります。運動エネルギーは前も後も \(64\) mJ です。\(e=0\) なら 2 台とも \(0.267\ \mathrm{m/s}\) で進み、残るのは \(21.3\) mJ だけです。",
 r"Velocities to the left are negative, and forgetting the sign is the usual mistake. A collision that is not elastic does not lose momentum, only kinetic energy. The bumpers here are modeled as springs of \(800\ \mathrm{N/m}\), soft enough for the contact to last some tens of milliseconds, and they stay dented by the amount that \(e\) requires. Real bumpers differ in detail, and \(e\) usually falls a little at higher speed. The final velocities do not depend on such details, only on \(e\).",
 r"左向きの速度は負です。符号を忘れるのがよくある間違いです。弾性衝突でない衝突でも、失われるのは運動エネルギーだけで、運動量は失われません。ここではバンパーを \(800\ \mathrm{N/m}\) のばねとしています。触れている時間が数十ミリ秒になる柔らかさで、\(e\) に応じた分だけへこんだまま残ります。実際のバンパーは細かい点が違い、\(e\) は速いほど少し下がるのがふつうです。それでも衝突後の速度は、そうした細かい点にはよらず、\(e\) だけで決まります。",
 'Two equal gliders collide, one of them at rest, with \\(e=1\\). What happens?','同じ質量の 2 台が、一方が止まった状態で \\(e=1\\) の衝突をします。何が起こりますか？',
 r"They exchange velocities. The moving glider stops dead and the other leaves with its full speed. That is the only way to keep both the momentum and the kinetic energy without passing through each other.",
 r"速度が入れ替わります。動いていた方はぴたりと止まり、もう一方が同じ速さで出ていきます。すり抜けずに運動量と運動エネルギーの両方を保つには、これしかありません。",
 [p('m1','First glider (kg)','1 台目の質量 (kg)',.1,.6,.05,.2),p('m2','Second glider (kg)','2 台目の質量 (kg)',.1,.6,.05,.4),p('u1','First velocity (m/s)','1 台目の速度 (m/s)',0,.8,.05,.8),p('u2','Second velocity (m/s)','2 台目の速度 (m/s)',-.6,.4,.05,0),p('e',r'Restitution \(e\)',r'反発係数 \(e\)',0,1,.05,1),p('t','Time after first contact (ms)','触れてからの時間 (ms)',-20,90,1,20)]),
L('mc-pool','3. A glancing hit, and the right angle of pool','3. かすめる衝突と、ビリヤードの直角',
 r"""Most hits are not head-on. A cue ball that strikes another ball off center sends it away at an angle and goes off to the other side itself. The rule that pool players learn follows from momentum alone.

Try: Drag the cue ball in the view from above. Then change the other ball to steel or to wood and look at the angle again.

Smooth balls can push on each other only straight through the point where they touch, that is, along the line joining their centers. So the struck ball must leave along that line. The offset \(b\) alone decides the direction, not the speed and not the masses.

The cue ball keeps the part of its velocity that points across the line of centers, because no force acted that way. Along the line it gives up most of its motion. For equal masses and a perfectly elastic hit it gives up all of it, as in the head-on case. What is left points across the line. The two balls separate at a right angle.

The momentum triangle says it in one picture. The two momenta after the hit add up, tip to tail, to the one before. The corner where they meet lies on a circle. When that circle has the incoming momentum as its diameter, the corner is a right angle, by the old theorem about the angle in a semicircle. A heavier ball makes the circle larger and the angle wider. A lighter one does the opposite.""",
 r"""たいていの衝突は正面衝突ではありません。手球が別の球の中心を外して当たると、相手は斜めに飛び出し、手球自身は反対側へそれます。ビリヤードをする人が覚える規則は、運動量だけから導けます。

試す：真上から見た図の手球をドラッグしてください。次に相手を鋼の球や木の球に替え、もう一度角度を見てください。

なめらかな球は、触れた点をまっすぐ通る向き、つまり中心どうしを結ぶ線の向きにしか押し合えません。だから、当てられた球は必ずこの線に沿って出ていきます。向きを決めるのはずれ \(b\) だけで、速さも質量も関係しません。

手球の速度のうち、中心線を横切る向きの成分はそのまま残ります。その向きには力がはたらかないからです。中心線の向きの成分は、ほとんどを相手に渡します。質量が等しく完全な弾性衝突なら、正面衝突のときと同じように全部渡します。残るのは中心線に垂直な成分だけなので、2 つの球は直角に分かれます。

運動量の三角形なら、これが 1 枚の図でわかります。衝突後の 2 つの運動量をつなぐと、衝突前の運動量になります。2 つがつながる角は、ある円の上にあります。入ってきた運動量がちょうどその円の直径なら、半円に対する円周角の定理によって、この角は直角です。重い球なら円は大きくなり、2 つの道の角は広がります。軽い球ならその逆です。""",
 [('Direction of the struck ball','当てられた球の向き',r"\sin\varphi=\frac{b}{2R}"),
  ('Its speed','その速さ',r"v_2=\frac{(1+e)\,m_1}{m_1+m_2}\,u\cos\varphi"),
  ('What the cue ball keeps','手球に残る運動量',r"m_1\mathbf v_1=m_1\mathbf u-m_2\mathbf v_2"),
  ('Equal masses, e = 1','質量が等しく e = 1',r"\mathbf v_1\cdot\mathbf v_2=0")],
 r"The cue ball comes at \(2\ \mathrm{m/s}\) and is half a ball off center, so \(\sin\varphi=0.5\) and \(\varphi=30^\circ\). With \(e=1\) the object ball leaves at \(2\cos30^\circ=1.73\ \mathrm{m/s}\) and the cue ball at \(2\sin30^\circ=1.00\ \mathrm{m/s}\), \(60^\circ\) to the other side. Together that is \(90^\circ\). Real balls have \(e\) near \(0.95\): then \(v_2=1.69\ \mathrm{m/s}\) and the angle is \(87.5^\circ\).",
 r"手球が \(2\ \mathrm{m/s}\) で、中心から球半分だけずれて当たるとします。\(\sin\varphi=0.5\) なので \(\varphi=30^\circ\) です。\(e=1\) なら、的球は \(2\cos30^\circ=1.73\ \mathrm{m/s}\) で、手球は \(2\sin30^\circ=1.00\ \mathrm{m/s}\) で、反対側へ \(60^\circ\) の向きに出ます。合わせて \(90^\circ\) です。実際の球の \(e\) は \(0.95\) ほどで、このとき \(v_2=1.69\ \mathrm{m/s}\)、角度は \(87.5^\circ\) です。",
 r"In the controls \(b\) is measured in ball diameters, so \(b=0.5\) is a half-ball hit. The right angle belongs to a cue ball that is not rolling when it hits. A cue ball that rolls keeps its forward spin, and the cloth then bends its path forward, so the final angle is smaller. The friction between the two balls, which turns the path of the object ball by a few degrees at most, is left out. The friction of the cloth is included: it slows the balls and sets them rolling, but it does not change their directions.",
 r"操作では \(b\) を球の直径を 1 として測っているので、\(b=0.5\) は半分ずれた当たりです。直角になるのは、当たる瞬間に手球が転がっていない場合です。転がっている手球には前向きの回転が残り、クロスとの摩擦で道が前へ曲がるので、最終的な角度は小さくなります。球どうしの摩擦は無視しています。これは的球の道を、大きくても数度変えるだけです。クロスとの摩擦は入れてあります。球は遅くなって転がり始めますが、向きは変わりません。",
 'The cue ball has the same mass as the other ball and hits it exactly in the middle, with \\(e=1\\). Where is the right angle?','質量の等しい球の真ん中に \\(e=1\\) で当てると、直角はどこにありますか？',
 r"There is none, because the cue ball stops and has no direction. The triangle has shrunk to a line: all the momentum goes to the struck ball.",
 r"直角はありません。手球は止まり、向きがなくなるからです。三角形は 1 本の線につぶれ、運動量はすべて当てられた球に移ります。",
 [p('b',r'Offset \(b\) (ball diameters)',r'ずれ \(b\)（球の直径を 1 とする）',-.95,.95,.05,.5),['ball','The other ball','相手の球',0,2,1,0,[['pool ball, 0.17 kg','同じ球、0.17 kg'],['steel, 0.77 kg','鋼、0.77 kg'],['wood, 0.07 kg','木、0.07 kg']]],p('e',r'Restitution \(e\)',r'反発係数 \(e\)',.5,1,.01,.95),p('t','Time after the hit (ms)','当たってからの時間 (ms)',-200,200,5,130)])])
