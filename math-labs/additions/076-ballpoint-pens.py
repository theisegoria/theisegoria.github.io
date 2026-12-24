# Addition by hand: the ballpoint pen (exec'd by build.py). Lab 1 is 3D.
add_expansion('ballpoint-pens','Ballpoint pens: a ball, a socket and a very thick ink','ボールペン：ボールと受け座と、とても濃いインク',r"""A ballpoint pen is a bearing that leaks on purpose. At its tip a hard ball a millimeter across turns in a socket, wetted on the inside by ink and rolled dry on the outside by the paper. The film it leaves is less than a thousandth of a millimeter thick, which is why a few drops of ink write for kilometers.

Everything depends on the ink. It must be thick enough not to run out past the ball or soak into the paper, and yet arrive at the ball as fast as it is used and let the ball turn freely. The answer is a paste ten thousand times thicker than water that turns thin where it is sheared hardest.

These experiments open the tip, balance the supply of ink against the writing, and follow the ink as it thins in the gap.""",r"""ボールペンは、わざと漏れるようにした軸受けです。先端では、直径 1 ミリメートルの硬いボールが受け座の中で回り、内側ではインクにぬれ、外側では紙に転がされてインクを渡します。残る膜の厚さは 1000 分の 1 ミリメートルにも満たず、だから数滴のインクで何キロメートルも書けます。

すべてはインクにかかっています。ボールの脇から流れ出たり、紙に染み込んだりしない濃さが必要で、それでいて、使われる速さでボールに届き、ボールを自由に回らせなければなりません。その答えが、水の 1 万倍濃く、最も強くずり変形を受ける場所で薄まるペーストです。

ここでの実験では、先端を開け、インクの供給と筆記のつり合いを調べ、すき間で薄まるインクを追います。""",'engineering','Rolling without slipping, viscosity, powers and logarithms','滑らずに転がる運動、粘性、累乗と対数','L. J. Bíró · Writing instrument, US Patent 2,390,636 (1945)','https://patents.google.com/patent/US2390636A/en',[
L('pen-tip','1. The tip','1. 先端',
 r"""The ball is made of tungsten carbide, one of the hardest materials that can be shaped into a sphere, because it has to roll for kilometers on paper, which is mildly abrasive, without losing its roundness.

Try: Change the diameter of the ball and the writing speed, and watch the inked side of the ball come round to the paper.

It sits in a socket machined into the end of a brass or steel tube, and the rim of the socket is pressed inward just beyond the middle of the ball to hold it. The clearance between ball and socket is about a thousandth of a millimeter. Ink reaches the back of the ball through a narrow channel.

When the pen moves, friction with the paper turns the ball without slipping, so its surface moves at the speed of the pen. The side that was inside, coated with ink, comes round to the paper and prints a line about half as wide as the ball. A ball of diameter \(d\) turns once for every \(\pi d\) of line.""",
 r"""ボールは、球に加工できる材料の中で最も硬い部類に入る、タングステンカーバイドでできています。わずかに研磨性のある紙の上を、丸さを失わずに何キロメートルも転がらなければならないからです。

試す：ボールの直径と書く速さを変えて、インクの付いた面が紙の側に回ってくるのを見てください。

ボールは、真鍮または鋼の管の端に削り出された受け座に収まり、受け座の縁は、ボールの中央のすぐ先で内側に押し曲げられて、ボールを保持します。ボールと受け座のすき間は、約 1000 分の 1 ミリメートルです。インクは、細い通路を通ってボールの背面に届きます。

ペンが動くと、紙との摩擦がボールを滑らせずに回すので、ボールの表面はペンと同じ速さで動きます。内側にあってインクが付いた面が紙の側に回ってきて、ボールの約半分の幅の線を残します。直径 \(d\) のボールは、線の長さ \(\pi d\) ごとに 1 回転します。""",
 [('Turns of the ball','ボールの回転数',r"N=\frac{1}{\pi d}\ \text{turns per unit length}"),
  ('Ink used per second','毎秒使うインク',r"\dot m=\rho\,w\,t\,v"),
  ('Length one refill writes','書ける長さ',r"\ell=\frac{m_{\rm ink}}{\rho\,w\,t}")],
 r'A 1.0 mm ball leaves a line 0.45 mm wide and a film 0.40 μm thick, so a meter of writing uses \(1050\times0.45\times10^{-3}\times0.40\times10^{-6}=1.9\times10^{-7}\) kg, or 189 μg. A refill holding 0.4 g therefore writes 2.1 km. The ball turns 318 times a meter, 1910 rpm at a writing speed of 10 cm/s, and about 670 000 times over the life of the refill. A 0.7 mm ball writes 4.3 km on the same ink.',
 r'直径 1.0 mm のボールは、幅 0.45 mm の線と、厚さ 0.40 μm の膜を残します。したがって、1 m 書くと \(1050\times0.45\times10^{-3}\times0.40\times10^{-6}=1.9\times10^{-7}\) kg、つまり 189 μg を使います。0.4 g 入りの替え芯では、2.1 km 書けます。ボールは 1 m あたり 318 回転し、毎秒 10 cm で書くと毎分 1910 回転、替え芯を使い切るまでに約 67 万回転します。直径 0.7 mm のボールなら、同じインクで 4.3 km 書けます。',
 r'The width of the line and the thickness of the film are fits to an ordinary medium ballpoint and are taken to scale with the ball. In practice they also change with pressure, speed, paper and temperature. The tip is drawn to scale, with the clearance round the ball enlarged so that the ink film can be seen.',
 r'線の幅と膜の厚さは、普通の中字のボールペンに合わせた値で、ボールの大きさに比例するとしています。実際には、筆圧、速さ、紙、温度によっても変わります。先端は縮尺どおりに描いていますが、インクの膜が見えるように、ボールの周りのすき間は拡大しています。',
 r'Why does a ballpoint skip on a glossy photograph or a greasy patch of paper?',r'ボールペンが、光沢のある写真や、紙の油の付いた部分でかすれるのはなぜですか。',
 r'The ball is turned only by friction with the surface. On something smooth or greasy it slides instead of rolling, so no fresh inked surface comes round, and the little ink already outside is soon used up.',
 r'ボールを回すのは、表面との摩擦だけです。滑らかな面や油の付いた面では、ボールは転がらずに滑るので、インクの付いた新しい面が回ってきません。すでに外側にあるわずかなインクは、すぐに使い切られます。',
 [p('d','Diameter of the ball (mm)','ボールの直径（mm）',0.3,1.6,0.1,1),p('v','Writing speed (cm/s)','書く速さ（cm/s）',2,30,1,10)]),
L('ink-feed','2. Feeding the ball','2. ボールへのインクの供給',
 r"""There is no pump in the pen. With the point down, the weight of the ink column pushes it toward the ball, and the ink flows along its tube as any liquid flows along a pipe: at a rate proportional to the pressure pushing it and to the fourth power of the radius, and inversely proportional to its viscosity.

Try: Tilt the pen past horizontal and watch the ink creep back, then add gas pressure behind the ink.

For a thin liquid that rate would be enormous compared with the trickle that writing uses, and the pen would blot. Ballpoint ink is a paste of dye in oil with a viscosity around ten thousand times that of water, chosen so that the tube can deliver a few times what the ball takes and no more.

The price is that gravity is all there is. Tilt the pen past horizontal and the column creeps slowly back from the ball. Pens meant to write in any position put compressed gas behind the ink, and use a still thicker ink to match.""",
 r"""ペンにはポンプがありません。先端を下に向けると、インクの柱の重さがインクをボールのほうへ押し、インクは、どんな液体も管の中を流れるのと同じように流れます。流量は、押す圧力と半径の 4 乗に比例し、粘度に反比例します。

試す：ペンを水平より上に傾けて、インクが戻っていくのを見てください。次に、インクの後ろに気体の圧力を加えてください。

薄い液体では、その流量は、書くときに使うわずかな量に比べて非常に大きく、ペンはにじんでしまいます。ボールペンのインクは、油に染料を溶かしたペーストで、粘度は水の約 1 万倍です。管が、ボールが使う量の数倍だけを送り、それ以上は送らないように選ばれています。

その代わり、頼れるのは重力だけです。ペンを水平より上に傾けると、インクの柱はゆっくりボールから離れていきます。どんな向きでも書けるペンは、インクの後ろに圧縮した気体を入れ、それに合わせてさらに濃いインクを使います。""",
 [('Flow along the tube','管の中の流量',r"Q=\frac{\pi r^{4}}{8\mu}\left(\rho g\cos\theta+\frac{\Delta p}{L}\right)"),
  ('Speed of the ink','インクの速さ',r"\begin{aligned}u&=\frac{Q}{\pi r^{2}}\\&=\frac{r^{2}}{8\mu}\left(\rho g\cos\theta+\frac{\Delta p}{L}\right)\end{aligned}")],
 r'For a tube of radius 0.8 mm and ink of 10 Pa s, point down, \(Q=\pi(0.0008)^{4}\times1050\times9.81/(8\times10)=1.66\times10^{-10}\) m³/s, or 0.166 μL/s. Writing at 10 cm/s with a 1 mm ball uses 0.018 μL/s, so supply is 9 times demand. Left alone the column would move at 0.08 mm/s. Held point-up it retreats at the same speed. Ink as thin as water would arrive at 1660 μL/s.',
 r'半径 0.8 mm の管と 10 Pa s のインクで、先端を下に向けると、\(Q=\pi(0.0008)^{4}\times1050\times9.81/(8\times10)=1.66\times10^{-10}\) m³/s、つまり 0.166 μL/s です。直径 1 mm のボールで毎秒 10 cm で書くと 0.018 μL/s を使うので、供給は需要の 9 倍です。放置すると、柱は 0.08 mm/s で進みます。先端を上に向けると、同じ速さで後退します。水のように薄いインクなら、1660 μL/s で届きます。',
 r'The ink is treated here as a plain liquid of one viscosity in a tube of constant bore, driven by its own weight over its whole length. The narrow channel just behind the ball, surface tension at the open end, and the follower plug of grease that some refills carry are left out. The gas-pressure line uses the same ink; a real pressurized refill uses one many times thicker, so that it does not leak. For ink nearly as thin as water the flow would also become turbulent, so the very fast speeds shown there are far too high.',
 r'ここでは、インクを一つの粘度を持つ普通の液体とし、内径が一定の管の中を、全長にわたって自分の重さで押されるとしています。ボールのすぐ後ろの細い通路、開いた端での表面張力、一部の替え芯に入っているグリースの栓は扱っていません。気体の圧力の線は同じインクを使っていますが、実際の加圧式の替え芯は、漏れないように何倍も濃いインクを使います。また、水に近いほど薄いインクでは流れが乱れるので、そこで示される非常に大きな速さは、実際よりはるかに大きい値です。',
 r'A ballpoint left point-up in a pot for a week often will not start. Why, and why does scribbling revive it?',r'ボールペンを、先端を上にして 1 週間ペン立てに入れておくと、書き出せないことがよくあります。なぜですか。また、ぐるぐる書くと直るのはなぜですか。',
 r'Point-up, gravity draws the ink slowly away from the ball, leaving a gap, and what remained on the ball has dried. Scribbling point-down turns the ball, breaks the dried film and gives gravity time to bring the column back.',
 r'先端を上にすると、重力がインクをゆっくりボールから引き離し、すき間ができます。ボールに残ったインクは乾いています。先端を下にしてぐるぐる書くと、ボールが回って乾いた膜が壊れ、その間に重力がインクの柱を戻します。',
 [p('lmu','Viscosity (power of ten, Pa s)','粘度（10 の何乗か、Pa s）',-3,2,0.1,1),p('tilt','Tilt from point-down (degrees)','先端を真下にした向きからの傾き（度）',0,180,5,0),p('r','Radius of the ink tube (mm)','インクの管の半径（mm）',0.4,1.5,0.1,0.8),p('v','Writing speed (cm/s)','書く速さ（cm/s）',2,30,1,10),p('dp','Gas pressure behind the ink (bar)','インクの後ろの気体の圧力（bar）',0,3,0.2,0)]),
L('ink-rheology','3. Ink that thins when sheared','3. ずり変形で薄まるインク',
 r"""A paste thick enough to stay in the tube would seem too thick to let the ball turn. The gap between ball and socket is about a micrometer, and the ball’s surface crosses it at the speed of writing, so the ink there is sheared at a rate of about a hundred thousand per second.

Try: Set the flow index to one for an ordinary liquid, then lower it and watch the drag on the ball fall.

For an ordinary liquid the drag is the viscosity times that rate times the area, and with ten pascal-seconds it would come to more than a newton, more than the hand presses down with.

Pen inks are not ordinary liquids. They contain long resin molecules that are tangled when the ink is still and line up along the flow when it is sheared, so the viscosity falls as the shear rate rises. A common description is a power law: viscosity proportional to the shear rate raised to the power \(n-1\), with \(n\) less than one. The same ink is then a paste in the tube and an oil in the gap.""",
 r"""管の中にとどまるほど濃いペーストは、ボールを回すには濃すぎるように思えます。ボールと受け座のすき間は約 1 マイクロメートルで、ボールの表面は書く速さでそこを横切ります。そのため、そこにあるインクは、毎秒約 10 万という速さでずり変形を受けます。

試す：流動指数を 1 にすると普通の液体になります。そこから下げて、ボールにかかる抵抗が小さくなるのを見てください。

普通の液体では、抵抗は、粘度にその速さと面積を掛けたものです。10 Pa s では 1 ニュートンを超え、手が押し付ける力より大きくなります。

ペンのインクは、普通の液体ではありません。長い樹脂の分子を含んでいて、静止しているときは絡み合い、ずり変形を受けると流れに沿って並ぶので、ずり速度が上がると粘度が下がります。よく使われる表し方は、べき乗則です。粘度が、ずり速度の \(n-1\) 乗に比例し、\(n\) は 1 より小さいとします。同じインクが、管の中ではペースト、すき間では油になります。""",
 [('Shear rate','ずり速度',r"\dot\gamma=\frac{v}{h}"),
  ('Viscosity','粘度',r"\mu(\dot\gamma)=K\,\dot\gamma^{\,n-1}"),
  ('Shear stress','ずり応力',r"\tau=K\,\dot\gamma^{\,n}"),
  ('Drag on the ball','ボールにかかる抵抗',r"F=\tau A")],
 r'Writing at 10 cm/s over a gap of 1 μm gives \(\dot\gamma=0.1/10^{-6}=10^{5}\) per second. With \(K=10\) and \(n=0.6\) the viscosity there is \(10\times(10^{5})^{-0.4}=0.10\) Pa s, against 25 Pa s when barely stirred at 0.1 per second: 250 times thinner. The stress is \(0.10\times10^{5}=10^{4}\) Pa, and over the 1.57 mm² of ball inside the socket the drag is 16 mN. With no thinning it would be 1.6 N.',
 r'1 μm のすき間で毎秒 10 cm で書くと、\(\dot\gamma=0.1/10^{-6}=10^{5}\) 毎秒です。\(K=10\)、\(n=0.6\) のとき、そこでの粘度は \(10\times(10^{5})^{-0.4}=0.10\) Pa s です。毎秒 0.1 でほとんどかき混ぜないときは 25 Pa s なので、250 分の 1 に薄まっています。応力は \(0.10\times10^{5}=10^{4}\) Pa で、受け座の中にあるボールの 1.57 mm² にかかる抵抗は 16 mN です。薄まらなければ、1.6 N になります。',
 r'A power law has no limits at either end, where real inks level off, and the ink in the gap is taken to be sheared uniformly over half the surface of the ball. The values of \(K\) and \(n\) are representative, not those of any one product, and heating of the ink in the gap is ignored.',
 r'べき乗則には両端で限界がありませんが、実際のインクでは粘度が頭打ちになります。すき間のインクは、ボールの表面の半分で一様にずり変形を受けるとしています。\(K\) と \(n\) の値は代表的なもので、特定の製品のものではありません。すき間でのインクの発熱は無視しています。',
 r'Gel pens use a water-based ink, yet they do not leak like a fountain pen held point-down with its feed removed. What keeps the ink in?',r'ゲルインクのペンは水性のインクを使いますが、ペン芯を外して先端を下に向けた万年筆のようには漏れません。何がインクをとどめているのですか。',
 r'The gel thins far more steeply than ballpoint paste: at rest it is close to a soft solid and will not flow under its own weight, while in the gap under the ball it is sheared so fast that it runs almost like water. The ball starts the flow and stops it.',
 r'ゲルは、ボールペンのペーストよりはるかに急に薄まります。静止しているときは柔らかい固体に近く、自分の重さでは流れません。ボールの下のすき間では、非常に速いずり変形を受けて、ほとんど水のように流れます。流れを始めるのも止めるのも、ボールです。',
 [p('n','Flow index n (1 = no thinning)','流動指数 n（1 = 薄まらない）',0.2,1,0.05,0.6),p('K','Viscosity at one per second (Pa s)','毎秒 1 のずり速度での粘度（Pa s）',1,50,1,10),p('gap','Gap round the ball (μm)','ボールの周りのすき間（μm）',0.5,5,0.5,1),p('v','Writing speed (cm/s)','書く速さ（cm/s）',2,30,1,10)])])
