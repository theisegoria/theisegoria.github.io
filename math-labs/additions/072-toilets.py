# Addition by hand: the flush toilet (exec'd by build.py). Lab 2 is 3D.
add_expansion('toilets','Flush toilets: the siphon and the float valve','水洗トイレ：サイフォンとフロート弁',r"""A flush toilet has no motor, no sensor and no power supply, and yet it carries out a timed sequence: empty the bowl completely, seal the drain against sewer gas, refill itself to the same level every time, and stop. It does this with two old ideas.

The bowl empties because the bend behind it turns into a siphon when water arrives quickly enough, and a siphon, once started, pulls with the weight of the water falling down its far side. The cistern refills because a float on a lever closes the supply with the buoyancy of the water it sits in.

These experiments pour water into a bowl fast and slow, saw a toilet in half and run it through a flush, and balance the float against the mains.""",r"""水洗トイレには、モーターもセンサーも電源もありません。それでも、決まった順序の動作を行います。便器を完全に空にし、下水のガスに対して排水口をふさぎ、毎回同じ水位まで水を入れ直し、止まります。これを可能にしているのは、二つの古い仕組みです。

便器が空になるのは、水が十分な速さで入ると、奥の曲がりがサイフォンに変わるからです。サイフォンは、いったん始まると、向こう側を落ちていく水の重さで引っ張ります。タンクに水が戻るのは、てこに付いたフロートが、自分が浮いている水の浮力で給水を止めるからです。

ここでの実験では、便器に水を速く、また遅く注ぎ、便器を半分に切って洗浄を再現し、フロートと水道の圧力をつり合わせます。""",'engineering','Pressure in a fluid at rest, Bernoulli’s equation, buoyancy and levers','静止した流体の圧力、ベルヌーイの式、浮力とてこ','F. M. White · Fluid Mechanics (McGraw-Hill), chapters on the Bernoulli equation and flow from tanks','https://www.mheducation.com/highered/product/fluid-mechanics-white/M9781260258318.html',[
L('bowl-siphon','1. The bowl is a siphon','1. 便器はサイフォンである',
 r"""Behind the bowl the outlet pipe rises over a crest before it falls to the drain. Water stands in the bowl level with that crest, and since the mouth of the pipe is below the surface, the standing water seals the pipe. Add water slowly and it simply spills over the crest at the rate it arrives.

Try: Pour the same amount of water slowly and then quickly, and see when the siphon starts.

Add it quickly and the level rises faster than the crest can shed it, until the pipe runs full from end to end. Now the column of water falling down the far leg is heavier than the short column on the near side, and the difference pulls the contents of the bowl up and over.

The flow is set by the height of the fall and the friction in the pipe, not by the supply. It lasts until the bowl is drawn down to the mouth of the pipe, where air is sucked in with a gurgle and the siphon breaks.""",
 r"""便器の奥では、排水の管がいったん頂上を越えて上がり、その後、排水管へ下ります。便器の水は、その頂上と同じ高さにたまっています。管の入口は水面より下にあるので、たまった水が管をふさぎます。水をゆっくり足すと、入ってきた分だけ頂上を越えてこぼれます。

試す：同じ量の水を、ゆっくり注いだときと速く注いだときで比べて、サイフォンがいつ始まるかを見てください。

速く足すと、頂上が流せる速さより水位が速く上がり、ついには管が端から端まで水で満たされます。すると、向こう側の脚を落ちる水の柱は、手前の短い柱より重くなり、その差が便器の中身を引き上げて頂上を越えさせます。

流量は、供給ではなく、落差の高さと管の摩擦で決まります。便器の水位が管の入口まで下がると、ごぼごぼと空気が吸い込まれて、サイフォンは切れます。""",
 [('Spilling over the crest','頂上を越える流れ',r"Q_{\rm weir}=C\,h^{3/2}"),
  ('Speed in the siphon','サイフォンの流速',r"v_{\rm siphon}=\sqrt{\frac{2g\,(h+H)}{1+K}}"),
  ('Flow in the siphon','サイフォンの流量',r"Q_{\rm siphon}=a\,v_{\rm siphon}")],
 r'The pipe is 55 mm across, an area of 23.8 cm², with a fall of 25 cm beyond the crest and losses of \(K=3\). With the bowl at crest level the siphon runs at \(\sqrt{2\times9.81\times0.25/4}=1.11\) m/s, which is 2.63 L/s. It starts when the bowl is 4.9 cm above the crest. Six liters poured in over 3 s, at 2 L/s, starts it and 7.5 L leave: the pour plus 1.5 L of the bowl’s own water. The same six liters over 30 s raise the level by only 1.7 cm and 5.9 L spill over, leaving the bowl as it was.',
 r'管は直径 55 mm、断面積 23.8 cm² で、頂上の先に 25 cm の落差があり、損失は \(K=3\) です。便器の水位が頂上の高さにあるとき、サイフォンは \(\sqrt{2\times9.81\times0.25/4}=1.11\) m/s、つまり 2.63 L/s で流れます。サイフォンは、便器の水位が頂上より 4.9 cm 高くなると始まります。6 リットルを 3 秒で、つまり 2 L/s で注ぐとサイフォンが始まり、7.5 L が出ていきます。注いだ水に加えて、便器自身の水 1.5 L です。同じ 6 リットルを 30 秒かけて注ぐと、水位は 1.7 cm しか上がらず、5.9 L がこぼれて、便器は元のままです。',
 r'The bowl is a tank of constant surface area and the pipe starts to siphon at a fixed flow over the crest; in a real bowl the shape of the passage and jets that aim water into it decide the moment. Washdown bowls, common in Europe, do not siphon at all and rely on the rush of water alone.',
 r'便器は水面の面積が一定の容器とし、頂上を越える流量が決まった値に達すると管がサイフォンになるとしています。実際の便器では、通路の形や、そこへ水を向ける噴流がその瞬間を決めます。ヨーロッパに多い洗い落とし式の便器は、サイフォンをまったく使わず、水の勢いだけに頼ります。',
 r'Why does the flush stop on its own, instead of the siphon going on to drain the cistern’s refill as well?',r'サイフォンが、タンクから補給される水まで流し続けることなく、洗浄がひとりでに止まるのはなぜですか。',
 r'A siphon needs an unbroken column of water. When the bowl has been drawn down to the mouth of the pipe, air enters, the column breaks and the pull is gone. The slow refill that follows only raises the level back to the crest, far too gently to fill the pipe again.',
 r'サイフォンには、途切れない水の柱が必要です。便器の水位が管の入口まで下がると、空気が入って柱が切れ、引く力がなくなります。その後のゆっくりした補給は、水位を頂上まで戻すだけで、管を再び満たすには穏やかすぎます。',
 [p('vol','Water poured in (L)','注ぐ水の量（L）',2,9,0.5,6),p('secs','Time taken to pour (s)','注ぐのにかける時間（秒）',1,30,0.5,3)]),
L('toilet-cutaway','2. The whole toilet through a flush','2. 洗浄中の便器全体',
 r"""The cistern exists to deliver water faster than a household pipe can. It holds a few liters above a wide outlet closed by a rubber flapper. Pressing the handle lifts the flapper, which floats open until the level has fallen, and the water drops into the bowl in about three seconds.

Try: Change the flush volume and the mains pressure, and compare how fast the cistern empties with how slowly it refills.

Its speed through the outlet follows Torricelli’s law: the same as that of something that had fallen freely from the surface. As the head of water falls, so does the flow. The bowl then goes through the siphon cycle, and the float valve, which opened as soon as the level began to fall, refills the cistern slowly. A small tube sends part of the incoming water down the overflow pipe into the bowl, to put back the seal that the siphon carried away.""",
 r"""タンクは、家庭の水道管より速く水を送るためにあります。ゴムのフラッパーで閉じた広い出口の上に、数リットルの水をためています。レバーを押すとフラッパーが持ち上がり、水位が下がるまで浮いて開いたままになり、水は約 3 秒で便器に落ちます。

試す：洗浄水量と水道の圧力を変えて、タンクが空になる速さと、水が戻る遅さを比べてください。

出口を通る速さは、トリチェリの法則に従います。水面から自由落下した物体と同じ速さです。水深が下がるにつれて、流量も減ります。その後、便器ではサイフォンの一連の動作が起こります。水位が下がり始めるとすぐに開いたフロート弁が、タンクにゆっくり水を入れ直します。入ってくる水の一部は、細い管でオーバーフロー管を通って便器へ送られ、サイフォンが運び去った水の封を元に戻します。""",
 [('Torricelli’s law','トリチェリの法則',r"v=\sqrt{2gh}"),
  ('Flow through the outlet','出口の流量',r"Q=C_d\,a\sqrt{2gh}"),
  ('Time to empty','空になる時間',r"t=\frac{A}{C_d\,a}\sqrt{\frac{2}{g}}\left(\sqrt{h_0}-\sqrt{h_1}\right)")],
 r'The cistern has a surface of 600 cm² and stands 20 cm deep over a 50 mm outlet with a discharge coefficient of 0.6. At the start the flow is \(0.6\times19.6\times10^{-4}\times\sqrt{2\times9.81\times0.2}=2.33\) L/s. A 6 liter flush lowers the level by 10 cm, which by the formula takes 3.0 s; with the float valve already adding water it takes 3.4 s. The siphon breaks after 3.9 s and the cistern is full again after about a minute.',
 r'タンクは水面の面積が 600 cm² で、流量係数 0.6 の直径 50 mm の出口の上に、深さ 20 cm の水があります。最初の流量は \(0.6\times19.6\times10^{-4}\times\sqrt{2\times9.81\times0.2}=2.33\) L/s です。6 リットルの洗浄で水位は 10 cm 下がり、式によれば 3.0 秒かかります。フロート弁がすでに水を足しているので、実際には 3.4 秒です。サイフォンは 3.9 秒後に切れ、タンクは約 1 分後に再び満たされます。',
 r'The toilet is a generic close-coupled design drawn to scale and cut on its center line; the passages are shown with a constant width across the bowl, where a real casting is rounded. The rim channel that spreads the water round the bowl is not modeled, and the refill is played six times faster than life.',
 r'便器は、一般的な密結形を縮尺どおりに描き、中心線で切ったものです。通路は便器の幅方向に一定の幅で示していますが、実際の陶器は丸みを帯びています。水を便器の周りに広げる縁の水路は扱っておらず、給水は実際の 6 倍の速さで再生しています。',
 r'A dual-flush toilet offers 3 liters or 6. How does one cistern give both?',r'大小の切り替えがある便器は、3 リットルか 6 リットルを選べます。一つのタンクで、どうやって両方を実現しますか。',
 r'By closing the outlet at different levels. The small flush lets the flapper or valve drop back after the level has fallen about 5 cm, the large one after 10 cm. The first part of either flush is identical, because the head of water is the same.',
 r'出口を閉じる水位を変えます。小の洗浄では、水位が約 5 cm 下がったところでフラッパーや弁が戻り、大の洗浄では 10 cm 下がったところで戻ります。水深が同じなので、どちらの洗浄も最初の部分はまったく同じです。',
 [p('vol','Flush volume (L)','洗浄水量（L）',3,9,0.5,6),p('bar','Mains pressure (bar)','水道の圧力（bar）',1,6,0.5,3)]),
L('float-valve','3. The float valve','3. フロート弁',
 r"""The supply arrives at several times the pressure of the air, and something must shut it off at the right level without being told. A float valve does it with a lever.

Try: Raise the mains pressure and watch the float settle deeper, then change the lever ratio or the size of the float.

The water of the mains pushes on a small washer with a force equal to the pressure times the area of the opening. A float on the long arm of a lever pushes back on the washer, and its push is the weight of the water it displaces, multiplied by the ratio of the lever’s arms. As the cistern fills, the float sinks deeper, displaces more and presses harder, until it matches the mains and the flow stops.

A higher supply pressure simply makes the float settle a little deeper. Modern fill valves replace the ball and arm with a cup sliding on a column, but the balance of forces is the same.""",
 r"""給水は、大気の数倍の圧力で届きます。これを、指示なしに、正しい水位で止めるものが必要です。フロート弁は、てこを使ってこれを行います。

試す：水道の圧力を上げて、フロートが深く沈むのを見てください。次に、てこの比やフロートの直径を変えてください。

水道の水は、小さなパッキンを、圧力に開口の面積を掛けた力で押します。てこの長い腕に付いたフロートがパッキンを押し返し、その力は、フロートが押しのけた水の重さに、てこの腕の比を掛けたものです。タンクに水がたまると、フロートは深く沈み、多くの水を押しのけて強く押し、ついには水道の力とつり合って流れが止まります。

給水圧力が高ければ、フロートが少し深く沈んで落ち着くだけです。最近の給水弁は、玉と腕の代わりに、柱に沿って滑るカップを使いますが、力のつり合いは同じです。""",
 [('Balance at the washer','パッキンでのつり合い',r"p\,a_o=n\,\rho g\,V_{\rm sub}"),
  ('Volume under water','水中の体積',r"V_{\rm sub}=\frac{\pi d^{2}(3R-d)}{3}"),
  ('Flow when open','開いたときの流量',r"Q=C_d\,a_o\sqrt{\frac{2p}{\rho}}")],
 r'At 3 bar a 4 mm opening is pushed with \(3\times10^{5}\times12.6\times10^{-6}=3.77\) N. With a lever of 8 to 1 the float must supply 0.47 N, the weight of 48 mL of water. A 100 mm ball does that when it is 19 mm under, and fully sunk it could hold 33 bar. With the valve wide open the flow is \(0.7\times12.6\times10^{-6}\times\sqrt{600}=0.215\) L/s, 12.9 L/min, so 6 liters take 28 s; at 6 bar they take 20 s.',
 r'3 bar のとき、直径 4 mm の開口は \(3\times10^{5}\times12.6\times10^{-6}=3.77\) N で押されます。てこの比が 8 対 1 なら、フロートは 0.47 N、つまり水 48 mL の重さを出せば足ります。直径 100 mm の玉は、19 mm 沈むとこの力を出し、完全に沈めば 33 bar に耐えられます。弁が全開のときの流量は \(0.7\times12.6\times10^{-6}\times\sqrt{600}=0.215\) L/s、つまり毎分 12.9 L で、6 リットルに 28 秒かかります。6 bar では 20 秒です。',
 r'The float is a sphere with no weight of its own and the lever has no friction, so the real float sits a little deeper than shown. The flow is that of a sharp-edged opening with a coefficient of 0.7, with no allowance for the pipe leading to it.',
 r'フロートは自分の重さのない球とし、てこに摩擦はないとしています。そのため、実際のフロートは、ここに示したより少し深く沈みます。流量は、流量係数 0.7 の鋭い縁の開口のもので、そこまでの配管の影響は含めていません。',
 r'A cistern keeps running into its overflow. Bending the float arm downwards cures it. Why?',r'タンクの水が、オーバーフロー管に流れ続けています。フロートの腕を下に曲げると直ります。なぜですか。',
 r'The valve closes when the float is sunk to a fixed depth. Bending the arm down puts the float lower for the same position of the valve, so that depth is reached at a lower water level, below the top of the overflow tube.',
 r'弁は、フロートが決まった深さまで沈むと閉じます。腕を下に曲げると、弁の位置が同じでもフロートが低くなるので、その深さには、オーバーフロー管の上端より低い水位で達します。',
 [p('bar','Mains pressure (bar)','水道の圧力（bar）',1,10,0.5,3),p('n','Lever ratio','てこの比',2,12,1,8),p('fd','Diameter of the float (mm)','フロートの直径（mm）',50,120,5,100),p('o','Diameter of the opening (mm)','開口の直径（mm）',2,8,0.5,4)])])
