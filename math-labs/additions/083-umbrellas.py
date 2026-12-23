# Addition by hand: the umbrella (exec'd by build.py). Lab 1 is 3D.
add_expansion('umbrellas','Umbrellas: a triangle that opens','傘：開く三角形',r"""An umbrella has to be a rigid dome a meter across and, a moment later, a stick. It manages both with one idea repeated eight times round a shaft: a rib hinged at the top, propped by a strut whose other end slides.

Rib, strut and shaft form a triangle with two sides of fixed length and one that the hand changes, and as that side shortens the rib swings out. The same triangle, with different proportions, opens folding chairs, deck loungers, car bonnets and the legs of an ironing board.

In an umbrella it must also survive the wind, which loads the thin ribs as beams. These experiments open a frame, vary the proportions of the triangle, and bend the ribs in a gale.""",r"""傘は、直径 1 メートルの固いドームであり、次の瞬間には 1 本の棒でなければなりません。この両方を、中棒の周りに 8 回繰り返した一つの考えで実現しています。上端にちょうつがいで留めた親骨を、もう一方の端が滑る支えの棒で支えるという考えです。

親骨、支えの棒、中棒は、二つの辺の長さが一定で、一つの辺を手で変えられる三角形を作ります。その辺が短くなると、親骨は外側に振れます。同じ三角形が、比率を変えて、折りたたみ椅子、デッキチェア、車のボンネット、アイロン台の脚を開きます。

傘の場合は、風にも耐えなければなりません。風は、細い親骨に、はりとしての荷重をかけます。ここでの実験では、骨組みを開き、三角形の比率を変え、強風で親骨を曲げます。""",'engineering','The cosine rule, rates of change, bending of a beam','余弦定理、変化の割合、はりの曲げ','J. J. Uicker, G. R. Pennock and J. E. Shigley · Theory of Machines and Mechanisms, fifth edition (Oxford University Press, 2016)','https://global.oup.com/academic/product/theory-of-machines-and-mechanisms-9780190264482',[
L('umbrella-frame','1. The frame','1. 骨組み',
 r"""Every rib is hinged in a slotted ring at the top of the shaft, and a thin wire through all the slots is its pivot. Part-way along each rib a stretcher is hinged, and the other ends of all the stretchers are gathered in a second slotted ring, the runner, which slides freely on the shaft.

Try: Slide the runner up the shaft and watch every rib swing out together.

When the umbrella is closed the runner is at the bottom of its travel and each rib and its stretcher lie flat against the shaft. Pushing the runner up shortens one side of every triangle at once, and since the other two sides cannot change, the angle at the top must open.

The cloth is cut so that it becomes tight when the ribs are a little short of square to the shaft, and at that point a sprung catch pops out of the shaft under the runner and holds it. The tension in the cloth then pulls every rib tip inward against its stretcher, and the whole frame is locked in a state of balanced stress.""",
 r"""それぞれの親骨は、中棒の上端にある溝付きの輪にちょうつがいで留められています。すべての溝を通る細い針金が、その回転軸です。それぞれの親骨の途中には、受け骨がちょうつがいで留められています。すべての受け骨のもう一方の端は、二つ目の溝付きの輪である下ろくろに集められ、下ろくろは中棒の上を自由に滑ります。

試す：下ろくろを中棒に沿って押し上げて、すべての親骨が一斉に開くのを見てください。

傘が閉じているとき、下ろくろは移動範囲の一番下にあり、親骨と受け骨は中棒に沿って平らに重なっています。下ろくろを押し上げると、すべての三角形の一辺が同時に短くなります。ほかの二辺は変わらないので、上端の角度が開くしかありません。

布は、親骨が中棒に直角になる少し手前で張るように裁断されています。その位置で、ばね仕掛けのはじきが、下ろくろの下で中棒から飛び出して、下ろくろを支えます。布の張力は、すべての親骨の先端を、受け骨に逆らって内側に引きます。こうして、骨組み全体が、力がつり合った状態で固定されます。""",
 [('Angle of the rib','親骨の角度',r"\cos\phi=\frac{a^{2}+d^{2}-s^{2}}{2ad}"),
  ('Runner when closed','閉じたときの下ろくろ',r"d_{\rm closed}=a+s"),
  ('Width of the umbrella','傘の直径',r"W=2L\sin\phi")],
 r'With the stretcher joined 250 mm along the rib and 270 mm long, the closed runner is \(250+270=520\) mm below the top. Raising it to 400 mm gives \(\cos\phi=(250^{2}+400^{2}-270^{2})/(2\times250\times400)=0.748\), so the ribs stand at 42°. At 166 mm they reach 78°, and ribs 550 mm long span \(2\times550\times\sin78^\circ=1076\) mm. The runner has traveled 354 mm.',
 r'受け骨が、親骨に沿って 250 mm の位置につながり、長さが 270 mm のとき、閉じた状態の下ろくろは、上端から \(250+270=520\) mm 下にあります。これを 400 mm まで上げると、\(\cos\phi=(250^{2}+400^{2}-270^{2})/(2\times250\times400)=0.748\) なので、親骨は 42° に開きます。166 mm では 78° に達し、長さ 550 mm の親骨の幅は \(2\times550\times\sin78^\circ=1076\) mm です。下ろくろは、354 mm 移動しました。',
 r'The frame is a generic eight-rib stick umbrella drawn to scale. The ribs are given a fixed gentle curve and the cloth is stretched straight between neighboring ribs with a slight sag; real cloth is cut in shaped gores and pulls the ribs into their curve. The catch, the tip cups and the stitching that ties the cloth to each rib are not drawn.',
 r'骨組みは、一般的な 8 本骨の長傘を、縮尺どおりに描いたものです。親骨には、決まった緩やかな曲がりを与え、布は、隣り合う親骨の間に、わずかなたるみを付けてまっすぐに張っています。実際の布は、形を付けた三角の布を縫い合わせたもので、親骨を引いて曲がりを作ります。はじき、先端の金具、布を親骨に留める縫い目は描いていません。',
 r'Why do all the ribs open by exactly the same angle, however unevenly the runner is pushed?',r'下ろくろをどれほど不均一に押しても、すべての親骨がまったく同じ角度だけ開くのはなぜですか。',
 r'The runner is one rigid ring on a straight shaft, so every stretcher has its lower end at the same distance below the top. All eight triangles have the same three sides, and three sides fix a triangle completely.',
 r'下ろくろは、まっすぐな中棒の上の一つの固い輪なので、どの受け骨の下端も、上端から同じ距離にあります。8 つの三角形は、すべて同じ三辺を持ち、三辺が決まれば、三角形は完全に決まります。',
 [p('open','Runner position (0 = closed, 1 = open)','下ろくろの位置（0 = 閉、1 = 開）',0,1,0.02,1)]),
L('rib-linkage','2. One triangle, many umbrellas','2. 一つの三角形、さまざまな傘',
 r"""Where the stretcher joins the rib, and how long it is, decide how the umbrella behaves. A stretcher joined near the top needs only a short travel of the runner but moves the tips a long way for each millimeter, so it takes a hard push to tighten the cloth. Joined further out, it gives the hand more leverage and props the rib nearer its middle, at the cost of a longer runner travel and a longer frame when closed.

Try: Move the point where the stretcher joins the rib, change the stretcher’s length, and compare how far the runner has to travel.

The link between the two is exact. Since no energy is stored in rigid bars, the work done on the runner equals the work done at the tips, so the force needed at the runner is the pull at the tips multiplied by the ratio of tip travel to runner travel.

That ratio is large when the umbrella is nearly closed and falls as it opens, which suits the task: the cloth resists only at the end. A stretcher shorter than the distance to its joint cannot open the rib past the point where it stands square to the shaft.""",
 r"""受け骨が親骨につながる位置と、その長さが、傘の振る舞いを決めます。上端の近くにつないだ受け骨は、下ろくろの移動が短くて済みますが、1 mm ごとに先端を大きく動かすので、布を張るには強く押さなければなりません。外側につなぐと、手はより大きなてこの効果を得られ、親骨を中央に近いところで支えられますが、下ろくろの移動が長くなり、閉じたときの骨組みも長くなります。

試す：受け骨が親骨につながる位置と受け骨の長さを変えて、下ろくろの移動距離を比べてください。

この二つの関係は、正確に決まります。固い棒にはエネルギーが蓄えられないので、下ろくろにした仕事は、先端でなされる仕事に等しくなります。したがって、下ろくろに必要な力は、先端の引く力に、先端の移動と下ろくろの移動の比を掛けたものです。

この比は、傘がほぼ閉じているときに大きく、開くにつれて小さくなります。これは、目的に合っています。布が抵抗するのは、最後だけだからです。つなぎ目までの距離より短い受け骨は、中棒に直角になる位置より先へ、親骨を開けません。""",
 [('Work in, work out','仕事のつり合い',r"\begin{aligned}&F_{\rm runner}\,\delta d=n\,F_{\rm tip}\,L\,\delta\phi\\&\Rightarrow\quad F_{\rm runner}=n\,F_{\rm tip}\,L\left|\frac{d\phi}{dd}\right|\end{aligned}"),
  ('Widest opening','最も開いた角度',r"\phi_{\max}=\arcsin\frac{s}{a}\ \ (s<a)")],
 r'For the frame above, with ribs 550 mm long, the tips move 4.0 mm for each millimeter of runner when the runner is at 500 mm, 1.8 mm at 400 mm, and 1.5 mm when fully open at 166 mm. Holding a pull of 1 N at each of eight tips there takes \(8\times1.5=12\) N at the runner. A stretcher 200 mm long joined at 250 mm could open the ribs no further than \(\arcsin(200/250)=53^\circ\).',
 r'上の骨組みで、親骨の長さが 550 mm のとき、下ろくろが 500 mm の位置では、下ろくろ 1 mm ごとに先端が 4.0 mm 動きます。400 mm では 1.8 mm、全開の 166 mm では 1.5 mm です。そこで、8 本の先端それぞれの 1 N の引く力を支えるには、下ろくろに \(8\times1.5=12\) N が必要です。250 mm の位置につないだ長さ 200 mm の受け骨では、親骨は \(\arcsin(200/250)=53^\circ\) までしか開けません。',
 r'The bars are rigid and the hinges frictionless, and the force relation ignores the weight of the frame and the spring that some umbrellas use to help the runner up. The rib length is fixed at 550 mm and the open position is taken as 78° wherever the frame can reach it.',
 r'棒は変形せず、ちょうつがいに摩擦はないとしています。力の関係は、骨組みの重さや、下ろくろを押し上げる助けとして一部の傘が使うばねを無視しています。親骨の長さは 550 mm に固定し、骨組みが届く限り、開いた位置は 78° としています。',
 r'An automatic umbrella opens by itself at the press of a button. Where does the energy come from, and when was it put in?',r'自動開きの傘は、ボタンを押すとひとりでに開きます。そのエネルギーはどこから来て、いつ蓄えられたのですか。',
 r'From a coil spring round the shaft that pushes the runner up. The user compressed it when closing the umbrella, pulling the runner down against the spring until a catch held it. Closing takes more effort than with a plain umbrella, and opening takes none.',
 r'中棒の周りに巻かれ、下ろくろを押し上げるコイルばねからです。使う人が、傘を閉じるときに、ばねに逆らって下ろくろを引き下げ、留め金がかかるまで縮めました。閉じるには普通の傘より力が要り、開くには力が要りません。',
 [p('open','Runner position (0 = closed, 1 = open)','下ろくろの位置（0 = 閉、1 = 開）',0,1,0.02,0.6),p('a','Stretcher joins the rib at (mm)','受け骨が親骨につながる位置（mm）',120,400,10,250),p('s','Length of the stretcher (mm)','受け骨の長さ（mm）',120,420,10,270)]),
L('umbrella-wind','3. Wind','3. 風',
 r"""Held against the wind, an open canopy is a bluff cup, and the air piles up inside it. The force is the pressure of the moving air, half its density times the square of its speed, times the area of the canopy and a drag coefficient somewhat above one. Doubling the wind speed quadruples the force.

Try: Double the wind speed and see the force grow fourfold, then change what the ribs are made of.

That force reaches the hand through the ribs. Each rib is supported at its pivot and at the stretcher, and the part beyond the stretcher is a cantilever carrying its share of the wind along its length, so the greatest bending is at the stretcher joint.

Two things can then happen. If the ribs are flexible, their tips are bent back until the canopy passes through flat and snaps inside out, after which it can be pushed back. If they are stiff, they hold their shape until the stress at the joint exceeds what the material can bear, and then they kink there and stay kinked.""",
 r"""風に向けて持つと、開いた傘は、流れをせき止める椀になり、空気が内側にたまります。力は、動く空気の圧力、つまり密度の半分に速さの 2 乗を掛けたものに、傘の面積と、1 より少し大きい抗力係数を掛けたものです。風速が 2 倍になると、力は 4 倍になります。

試す：風速を 2 倍にして、力が 4 倍になるのを見てください。次に、親骨の材料を変えてください。

その力は、親骨を通って手に届きます。それぞれの親骨は、回転軸と受け骨で支えられていて、受け骨より先の部分は、風の分担を全長にわたって受ける片持ちばりです。そのため、曲げが最も大きいのは、受け骨のつなぎ目です。

ここで、二つのことが起こりえます。親骨がしなやかなら、先端が後ろに曲げられ、傘が平らな状態を通り過ぎて、ぱっと裏返ります。その後、元に押し戻せます。親骨が硬いなら、つなぎ目の応力が材料の限界を超えるまで形を保ち、その後、そこで折れ曲がって、元に戻りません。""",
 [('Force of the wind','風の力',r"F=\tfrac12\rho v^{2}C_dA"),
  ('Load along a rib','親骨にかかる荷重',r"w=\frac{F}{nL}"),
  ('Bending at the joint','つなぎ目の曲げ',r"M=\frac{w\,(L-a)^{2}}{2}"),
  ('Bend of the tip','先端のたわみ',r"\delta=\frac{w\,(L-a)^{4}}{8EI}")],
 r'A canopy with 550 mm ribs has a projected area of 0.92 m². In a 15 m/s wind the force is \(\tfrac12\times1.2\times15^{2}\times1.4\times0.92=174\) N, the weight of 18 kg. Eight ribs each carry 39.6 N/m, and the 300 mm beyond the stretcher bends with \(39.6\times0.3^{2}/2=1.78\) N m. A steel rib is stressed to 446 MPa, 37 per cent of its strength, and its tip moves 50 mm. A glass-fiber rib moves 136 mm: it turns inside out at 13 m/s and does not break until 22 m/s. Steel turns inside out at 22 m/s and breaks at 25 m/s.',
 r'親骨が 550 mm の傘の投影面積は 0.92 m² です。15 m/s の風では、力は \(\tfrac12\times1.2\times15^{2}\times1.4\times0.92=174\) N、つまり 18 kg の重さに当たります。8 本の親骨は、それぞれ 39.6 N/m を受け、受け骨より先の 300 mm は \(39.6\times0.3^{2}/2=1.78\) N m で曲げられます。鋼の親骨の応力は 446 MPa で、強度の 37 % であり、先端は 50 mm 動きます。ガラス繊維の親骨は 136 mm 動きます。13 m/s で裏返りますが、22 m/s までは折れません。鋼は 22 m/s で裏返り、25 m/s で折れます。',
 r'The wind is steady and square to the canopy, with one drag coefficient and the load spread evenly along every rib; real wind gusts, strikes at an angle and loads the windward ribs most. The three rib sections are representative of a fluted steel rib, a 3.5 mm glass-fiber rod and a carbon-fiber rod, and the canopy is said to turn inside out when the tips have moved by a fixed fraction of the overhang.',
 r'風は定常で、傘に正面から当たるとし、抗力係数は一つで、荷重はすべての親骨に沿って均等に分布するとしています。実際の風は、突風になり、斜めに当たり、風上側の親骨に最も大きな荷重をかけます。三つの親骨の断面は、溝付きの鋼の親骨、直径 3.5 mm のガラス繊維の棒、炭素繊維の棒を代表するものです。傘は、先端が張り出しの一定の割合だけ動いたときに裏返るとしています。',
 r'Why do umbrellas made for storms often have more ribs, such as sixteen in place of eight?',r'嵐に備えた傘には、8 本ではなく 16 本など、親骨の多いものがよくあります。なぜですか。',
 r'The wind force on the canopy is the same, but it is shared among twice as many ribs, so each carries half the load and bends half as far, with half the stress at its stretcher joint. The canopy also keeps a rounder shape between ribs.',
 r'傘にかかる風の力は同じですが、2 倍の本数の親骨で分け合うので、1 本あたりの荷重は半分になります。曲がりも半分になり、受け骨のつなぎ目の応力も半分になります。また、親骨の間で、傘はより丸い形を保ちます。',
 [p('wind','Wind speed (m/s)','風速（m/s）',0,30,1,15),c('mat','Ribs made of','親骨の材料',0,2,1,0,[['spring steel','ばね鋼'],['glass fiber','ガラス繊維'],['carbon fiber','炭素繊維']]),p('n','Number of ribs','親骨の本数',6,16,1,8),p('Lr','Length of a rib (mm)','親骨の長さ（mm）',450,700,10,550)])])
