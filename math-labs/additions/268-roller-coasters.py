# Addition by hand: roller coasters (exec'd by build.py). All three labs are 3D.
add_expansion('roller-coasters','Roller coasters: shaping the force on a rider','ジェットコースター：体にかかる力を設計する',r"""A roller coaster has no engine on board. A chain lifts the train once, and from the first crest on everything is done with height, speed and the shape of the track. What the rider notices is none of these directly. It is the push of the seat, which can be several times the body’s weight, or nothing at all.

That push follows from one short rule. The seat has to supply whatever acceleration gravity does not: \(\mathbf f=(\mathbf a-\mathbf g)/g\), counted in multiples of the rider’s weight. On a curved track the acceleration is the square of the speed times the curvature, so a designer who knows the speed at each point can draw the force by bending the steel.

These experiments build a circuit and ride it, compare a circular loop with the teardrop that replaced it, and look closely at a banked turn, a roll and a hill on which the riders float.""",r"""ジェットコースターはエンジンを積んでいません。チェーンが列車を一度だけ持ち上げ、最初の山からは、高さと速さと線路の形だけですべてが決まります。乗客が感じるのは、そのどれでもありません。座席が押す力です。それは体重の何倍にもなり、まったくなくなることもあります。

その力は、短い一つの規則に従います。重力だけでは足りない分の加速度を、座席が与えなければなりません。体重を単位にすると \(\mathbf f=(\mathbf a-\mathbf g)/g\) です。曲がった線路では、加速度は速さの 2 乗に曲がり具合を掛けたものなので、各点での速さが分かっていれば、鋼を曲げることで力を描けます。

ここでの実験では、コースを作って走らせ、円のループとそれに取って代わったしずく形を比べ、傾いたカーブ、回転、そして乗客の体が浮く丘を近くで見ます。""",'engineering','Energy, circular motion, vectors, curvature','エネルギー、円運動、ベクトル、曲率','A.-M. Pendrill · Rollercoaster loop shapes (Physics Education, 2005; University of Gothenburg)','https://physics.gu.se/LISEBERG/eng/loop_pe.html',[
L('rc-track','1. Build a track and ride it','1. コースを作って走らせる',
 r"""The first crest is the train’s whole budget. Going down, height turns into speed, and going up, speed turns back into height. The weight of the train plays no part, because both kinds of energy are proportional to it.

Try: Raise the second hill until the train no longer gets over it. Then lower it and look for a crest where the seat stops pushing.

Every meter of track costs a little. Wheels roll with some resistance and the air pushes back, so the orange line in the right-hand graph, the height the train could still climb to, sinks slowly. Each hill has to stay below it. That is why the hills of a coaster get lower from start to finish.

Force comes from curvature. At the bottom of a valley the track bends upward, the seat has to turn the train as well as hold it up, and the push rises to three weights or more. Over a crest the track bends downward and gravity does the turning. If the train is fast enough for the shape of the hill, gravity is all that is needed, and the push falls to zero.

In the turns the track leans over. The builder chooses the angle so that, at the speed the train has there, the push comes up through the seat and not from the side.""",
 r"""最初の山が、列車の持つすべての元手です。下りでは高さが速さに変わり、上りでは速さが高さに戻ります。どちらのエネルギーも重さに比例するので、列車の重さは関係しません。

試す：2 つ目の山を、列車が越えられなくなるまで高くしてください。次に低くして、座席が押さなくなる山を探してください。

線路を 1 メートル進むごとに、少しずつ失われるものがあります。車輪には転がり抵抗があり、空気も押し返すので、右のグラフのオレンジの線、つまり列車がまだ登れる高さは、ゆっくり下がっていきます。どの山もそれより低くなければなりません。コースターの山が後になるほど低くなるのは、そのためです。

力は線路の曲がりから生まれます。谷の底では線路が上へ曲がっていて、座席は列車を支えるだけでなく向きも変えなければならないので、力は体重の 3 倍以上になります。山の上では線路が下へ曲がり、向きを変えるのは重力です。山の形に対して列車が十分に速ければ、重力だけで足り、座席の力は 0 になります。

カーブでは線路が傾いています。その角度は、そこでの速さで力が横からではなく座席からまっすぐに来るように選ばれています。""",
 [('Speed from height','高さから速さへ',r"v^2=v_0^2+2g(h_0-h)-\text{losses}"),
  ('Push on the rider','乗客にかかる力',r"\mathbf f=\frac{\mathbf a-\mathbf g}{g}"),
  ('Bottom of a valley','谷の底',r"f=1+\frac{v^2}{gR}"),
  ('Top of a crest','山の頂上',r"f=1-\frac{v^2}{gR}")],
 r'From a crest of 32 m to a valley at 4 m the drop is 28 m, which without losses would give \(\sqrt{2\times9.81\times28}=23.4\) m/s. With friction and air the train here reaches 22.8 m/s, or 82 km/h. At that speed a valley with a radius of 25 m would press the riders down with \(1+22.8^2/(9.81\times25)=3.1\) weights. On the second hill, 17 m high, about 16 m/s are left. A crest curved with a radius of \(16^2/9.81=26\) m is just enough to make them float.',
 r'高さ 32 m の山から 4 m の谷までの落差は 28 m で、損失がなければ速さは \(\sqrt{2\times9.81\times28}=23.4\) m/s になります。摩擦と空気抵抗があるので、ここでの列車は 22.8 m/s、時速 82 km に達します。この速さでは、半径 25 m の谷は乗客を体重の \(1+22.8^2/(9.81\times25)=3.1\) 倍で押します。高さ 17 m の 2 つ目の山では、速さは約 16 m/s 残っています。頂上の半径が \(16^2/9.81=26\) m なら、ちょうど体が浮きます。',
 r'The train is treated as a point at its middle, so the difference between the front and the back row, which riders notice at every crest, is left out. Rolling resistance is taken as 1.2 percent of the push on the wheels and air drag as proportional to the square of the speed; real values vary with the train. The marked limits, 5 weights for about a second and a half and one weight upward for longer times, are those of an international standard. The curves of the track are smoothed so that no force jumps, but no real layout is copied.',
 r'列車は中央の 1 点として扱っているので、乗客がどの山でも感じる、先頭と最後尾の違いは入っていません。転がり抵抗は車輪にかかる力の 1.2 パーセント、空気抵抗は速さの 2 乗に比例するとしていますが、実際の値は列車によって違います。グラフの限度（約 1.5 秒間で体重の 5 倍、長い時間では上向きに 1 倍）は、国際規格の値です。力が急に変わらないように線路の形をなめらかにしていますが、実在のコースを写したものではありません。',
 'Two trains, one empty and one full, start from the same crest without friction. Which is faster at the bottom?','空の列車と満員の列車が、摩擦のないコースで同じ山から出発します。底で速いのはどちらですか？',
 r'Neither. Both energy of height and energy of motion are proportional to the mass, which cancels: \(v=\sqrt{2gh}\) for both.',
 r'同じです。高さのエネルギーも運動のエネルギーも質量に比例するので打ち消し合い、どちらも \(v=\sqrt{2gh}\) です。',
 [p('H','First crest (m)','最初の山（m）',20,45,0.5,32),p('a','Second hill (m)','2 つ目の山（m）',5,40,0.5,17),p('b','Third hill (m)','3 つ目の山（m）',5,30,0.5,11),p('c','Last hill (m)','最後の山（m）',5,25,0.5,9),p('t','Moment of the ride','走行の時点',0,1,0.005,0.625)]),
L('rc-loop','2. Why loops are teardrops','2. ループはなぜしずく形なのか',
 r"""The first looping railways of the nineteenth century were circles, and they hurt people. A circle has the same radius everywhere, but the train is much faster at the bottom than at the top. If it is fast enough to stay on the track at the top, it is far too fast at the bottom.

Try: Lower the speed until the seat of the circle just lets go at the top, and read the largest push below.

The numbers are fixed by geometry. Between top and bottom the train gains the energy of one diameter, and the push at the bottom is always exactly six weights more than the push at the top. Even a circle that leaves its riders weightless at the top strikes them with six weights at the bottom.

It strikes them suddenly, too. On the flat run the push is one weight. At the first centimeter of the circle it is six. The neck feels that jump as a blow.

The teardrop is built from a curve whose bend grows steadily with distance, the Euler spiral. It begins with no curvature at all, so the push grows smoothly, and it becomes tight only near the top, where the train is slow. In the same height and at the same speed, the largest push falls from about six weights to about four.""",
 r"""19 世紀の最初のループは円で、乗客にけがをさせました。円の半径はどこでも同じですが、列車は底の方が頂上よりずっと速く走ります。頂上で線路から離れないだけの速さがあれば、底では速すぎるのです。

試す：円のループの頂上で座席がちょうど押さなくなるまで速さを下げ、そのときの底での最大の力を読み取ってください。

数字は幾何学で決まっています。頂上から底までに、列車は直径 1 つ分のエネルギーを得るので、底での力は、頂上での力よりつねにちょうど体重 6 倍分大きくなります。頂上で体重がなくなる円でも、底では乗客に 6 倍の力がかかります。

しかも、力は突然かかります。平らな区間では 1 倍ですが、円に入った最初の 1 センチで 6 倍になります。首にとっては殴られるようなものです。

しずく形は、進むにつれて曲がりが一様に増える曲線、オイラーらせんからできています。最初はまったく曲がっていないので力はなめらかに増え、きつく曲がるのは列車が遅くなる頂上付近だけです。同じ高さ、同じ速さで、最大の力は約 6 倍から約 4 倍に下がります。""",
 [('Push in a loop','ループでの力',r"f=\frac{v^2\kappa}{g}+\cos\theta"),
  ('Bottom of a circle','円の底',r"f_{\rm bottom}=f_{\rm top}+6"),
  ('Speed to hold on in a circle','円で離れないための速さ',r"v_0\ge\sqrt{5gR}"),
  ('Euler spiral','オイラーらせん',r"\kappa=\frac{d\theta}{ds}=c\,s")],
 r'Take a circle 20 m high, so \(R=10\) m, entered at 22.2 m/s. At the top \(v^2=22.2^2-4\times9.81\times10=100\), just above \(gR=98.1\), so the push there is \(100/98.1-1=0.02\). At the bottom it is \(1+22.2^2/98.1=6.02\). The teardrop of the same height has a radius of 6.3 m at its top. There the push is \(100/(9.81\times6.3)-1=0.62\), and the largest push anywhere on it is 3.9.',
 r'高さ 20 m、つまり \(R=10\) m の円に 22.2 m/s で入るとします。頂上では \(v^2=22.2^2-4\times9.81\times10=100\) で、\(gR=98.1\) をわずかに上回るので、力は \(100/98.1-1=0.02\) 倍です。底では \(1+22.2^2/98.1=6.02\) 倍です。同じ高さのしずく形では、頂上の半径は 6.3 m です。頂上の力は \(100/(9.81\times6.3)-1=0.62\) 倍で、ループ全体での最大は 3.9 倍です。',
 r'Losses are left out, and the train is a point; in a real loop the long train averages the speed, which changes the push at the top by some tenths of a weight between the rows. Real loops use several related shapes, among them arcs joined to Euler spirals and curves drawn for a constant force. The push is computed at the level of the rails, while the rider’s heart is about a meter closer to the middle of the loop. The supports are simplified.',
 r'損失は省き、列車は 1 点として扱っています。実際のループでは長い列車全体の速さが平均されるので、頂上の力は座る列によって体重の 10 分の数倍変わります。実際のループには、円弧とオイラーらせんをつないだ形や、力が一定になるように描いた曲線など、いくつかの形があります。力はレールの高さで計算していますが、乗客の心臓はそれより約 1 m ループの中心に近いところにあります。支柱は簡略化しています。',
 'Why does the difference of six weights not depend on the size of the circle?','体重 6 倍分という差が、円の大きさによらないのはなぜですか？',
 r'From top to bottom \(v^2\) grows by \(4gR\), and dividing by \(gR\) gives 4 whatever \(R\) is. The other 2 come from gravity, which helps to hold the train at the top and has to be overcome at the bottom.',
 r'頂上から底までに \(v^2\) は \(4gR\) 増え、\(gR\) で割ると \(R\) によらず 4 になります。残りの 2 は重力の分です。重力は、頂上では向きを変えるのを助け、底では打ち勝たなければならない相手になります。',
 [p('v0','Speed at the bottom (m/s)','底での速さ（m/s）',14,30,0.2,24),p('D','Height of the loops (m)','ループの高さ（m）',12,26,0.5,20),p('t','Moment','時点',0,1,0.005,0.43)]),
L('rc-banking','3. Turns, rolls and floating','3. カーブ、回転、浮遊',
 r"""In a flat curve the train is always accelerating toward the inside. If the track is level, that push comes from the side wall of the car and throws the riders against each other. Lean the track over and the same push comes from below, where the seat is.

Try: Drag the bank until the violet arrow vanishes. Then switch to the roll and lower its axis from the heart to the rails.

There is exactly one angle at which nothing is left to push from the side. It depends on speed and radius and not on the weight of anyone on board. A train that comes through more slowly than planned feels too much lean, and one that comes faster too little.

A roll poses another question: around which line should the train turn? If it turns about the rails, the riders’ heads swing round in a wide circle and are thrown outward. Coaster builders put the axis through the riders’ hearts. The body then spins on the spot, the head and the feet move little, and the track winds round that line like a corkscrew.

On a hill the push can be drawn away altogether. A ball thrown forward follows a parabola, and if the track has the same shape, train and riders fall together without touching. For a second or two they float. Gravity has not gone away. It is the only force left.""",
 r"""水平なカーブでは、列車はつねに内側へ加速しています。線路が水平なら、その力は車両の横の壁から来て、乗客どうしがぶつかります。線路を傾けると、同じ力が下から、つまり座席から来ます。

試す：紫の矢印が消えるまで傾きをドラッグしてください。次に「回転」に切り替え、軸を心臓からレールまで下げてみてください。

横からの力がまったくなくなる角度は、ただ 1 つです。それは速さと半径で決まり、乗っている人の体重にはよりません。予定より遅い列車では傾きが大きすぎ、速い列車では足りなくなります。

回転では別の問題があります。列車はどの線を軸に回るべきでしょうか。レールを軸にすると、乗客の頭は大きな円を描いて外へ振られます。そこで設計者は、軸が乗客の心臓を通るようにします。体はその場で回り、頭も足もあまり動かず、線路の方がその線のまわりをコルク抜きのように巻きます。

丘では、座席の力をまったくなくすこともできます。前へ投げたボールは放物線を描きます。線路を同じ形にすれば、列車と乗客は互いに触れることなく一緒に落ちます。1、2 秒の間、体が浮きます。重力がなくなったのではありません。残っている力が重力だけになったのです。""",
 [('Bank with no side push','横向きの力が消える傾き',r"\tan\phi=\frac{v^2}{gR}"),
  ('Side push at any bank','ある傾きでの横向きの力',r"f_{\rm side}=\frac{v^2}{gR}\cos\phi-\sin\phi"),
  ('Roll about an axis at distance r','距離 r の軸のまわりの回転',r"f_{\rm swing}=\frac{r\omega^2}{g}"),
  ('Hill on which riders float','体が浮く丘',r"h(x)=h_0-\frac{g\,x^2}{2v_x^2}")],
 r'At 18 m/s in a curve of radius 22 m, \(v^2/(gR)=324/215.8=1.50\), so the right bank is \(\arctan1.50=56.3^\circ\), and the seat then pushes with \(\sqrt{1+1.50^2}=1.80\) weights. At a bank of \(45^\circ\) a side push of \((1.50-1)/\sqrt2=0.35\) is left over. In the roll at 18 m/s the fastest rate is about 290° a second. With the axis 1.0 m below the heart that adds \(1.0\times5.05^2/9.81=2.6\) weights, and with the axis at the heart nothing. The hill is drawn for 16 m/s: crossed at 20 m/s, its top gives \(1-(20/16)^2=-0.56\), a pull from the lap bar.',
 r'半径 22 m のカーブを 18 m/s で走ると \(v^2/(gR)=324/215.8=1.50\) なので、ちょうどよい傾きは \(\arctan1.50=56.3^\circ\) で、座席は体重の \(\sqrt{1+1.50^2}=1.80\) 倍で押します。傾きが \(45^\circ\) なら、横向きに \((1.50-1)/\sqrt2=0.35\) 倍の力が残ります。18 m/s での回転では、最も速いとき 1 秒に約 290° 回ります。軸が心臓の 1.0 m 下にあると、\(1.0\times5.05^2/9.81=2.6\) 倍の力が加わり、軸が心臓にあれば何も加わりません。丘は 16 m/s のために描いたものです。20 m/s で越えると、頂上の力は \(1-(20/16)^2=-0.56\) 倍で、安全バーが体を引き下げます。',
 r'The force is worked out for the heart of one rider. In the turn it is computed at the radius of the track and the car is a rigid body that follows the rails exactly. In the figure of the roll, lengths along the track are shortened to two fifths so that the whole turn fits; the angles and forces belong to the true length of 42 m. The hill is drawn with a track 1.7 times too thick. The speed along the roll is held constant.',
 r'力は 1 人の乗客の心臓について求めています。カーブでは線路の半径で計算し、車両はレールに正確に沿う変形しない物体としています。回転の図では、全体が入るように、線路に沿った長さを 5 分の 2 に縮めています。角度と力は、実際の長さ 42 m に対するものです。丘の線路の断面は 1.7 倍の太さで描いています。回転中の速さは一定としています。',
 'Riders float over a hill. Has gravity become weaker there?','乗客は丘の上で浮きます。そこでは重力が弱くなっているのですか？',
 r'No. Gravity is the same as on the ground. The riders float because train and riders fall at the same rate, so the seat has nothing left to push against.',
 r'いいえ。重力は地上と同じです。列車と乗客が同じように落ちるので、座席が押すものがなくなり、体が浮きます。',
 [c('el','Element','区間',0,2,1,0,[['Turn','カーブ'],['Roll','回転'],['Hill','丘']]),p('v','Speed (m/s)','速さ（m/s）',8,26,0.5,18),p('bank','Bank of the turn (°)','カーブの傾き（°）',0,85,1,30),p('off','Axis of the roll below the heart (m)','回転の軸、心臓からの距離（m）',0,1.5,0.05,0),p('p','Place along the track','線路上の位置',0,1,0.005,0.36)])])
