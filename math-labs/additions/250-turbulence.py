# Addition by hand: turbulence (exec'd by build.py). All three labs are 3D.
add_expansion('turbulence','Turbulence: from the first eddies to the smallest','乱流：最初の渦から最小の渦まで',r"""Open a tap a little and the water falls like a glass rod. Open it further and it turns rough and noisy. Nothing in the water has changed except its speed. The flow has become turbulent: it swirls in eddies of many sizes, and no two moments look alike.

Which of the two you get depends mainly on one number. Osborne Reynolds showed in 1883 that what matters is \(Re=Ud/\nu\), the speed times the width divided by the viscosity \(\nu\). It compares the tendency of the fluid to keep going with the friction that would smooth it out. When \(Re\) is small, friction wins. When it is large, disturbances grow.

Once turbulence is there, energy moves through it in steps. Large eddies are stirred by the flow, and they break up into smaller ones, which break up in turn. Only the smallest are weak enough for friction to stop, and there the energy becomes heat. Lewis Fry Richardson described this cascade in 1922. In 1941 Andrei Kolmogorov turned it into numbers, using little more than the units of the quantities involved.

The equations of motion are known and are the same for calm and turbulent flow. What is missing is a general solution. Even so, some features are the same in every turbulent flow, whatever its size: the law of the cascade, and the profile of the average speed near a wall.

The experiments repeat Reynolds’ test with a thread of dye in a glass pipe, take apart a computed box of turbulence one size at a time, and look closely at the thin layer where moving water meets a wall.""",r"""蛇口を少しだけ開くと、水はガラスの棒のように落ちます。さらに開くと、表面が荒れて音も大きくなります。変わったのは水の速さだけです。流れは乱流になり、さまざまな大きさの渦を巻いて、同じ瞬間は二度と現れません。

どちらになるかは、主に 1 つの数で決まります。オズボーン・レイノルズは 1883 年、重要なのは \(Re=Ud/\nu\)、つまり速さと幅の積を動粘性係数 \(\nu\) で割った値であることを示しました。流体がそのまま動き続けようとする性質と、それをならそうとする摩擦とを比べる数です。\(Re\) が小さければ摩擦が勝ち、大きければ乱れが成長します。

いったん乱流になると、エネルギーは段階を踏んで移っていきます。大きな渦は流れにかき混ぜられて生まれ、小さな渦に分かれ、それがさらに分かれます。摩擦で止まるほど弱いのは最も小さな渦だけで、そこでエネルギーは熱になります。ルイス・フライ・リチャードソンは 1922 年にこのカスケードを描写しました。1941 年にはアンドレイ・コルモゴロフが、関係する量の単位だけをほぼ頼りに、これを数で表しました。

運動方程式はわかっていて、穏やかな流れでも乱流でも同じです。足りないのは一般的な解です。それでも、どんな大きさの乱流にも共通する特徴があります。カスケードの法則と、壁の近くの平均速度の分布です。

ここでの実験では、ガラス管に染料の糸を流したレイノルズの試験を再現し、計算で得た乱流の箱を渦の大きさごとに分解し、動く水が壁に接する薄い層を間近で見ます。""",'physics','Flow of liquids, pressure and viscosity; the Reynolds number; powers and logarithmic scales; a first idea of waves of different lengths in one signal','液体の流れ・圧力・粘性、レイノルズ数、べき乗と対数目盛、1 つの信号に含まれるさまざまな波長の波という考え方','S. B. Pope · Turbulent Flows (Cambridge University Press)','https://www.cambridge.org/highereducation/books/turbulent-flows/C58EFF59AF9B81AE6CFAC9ED16486B3A',[
L('tu-pipe','1. Reynolds’ dye: when a pipe flow breaks up','1. レイノルズの染料：管の流れが乱れるとき',
 r"""Let water run slowly through a glass pipe and feed a thread of dye into the middle. The thread runs straight from end to end. The water moves in layers that slide past one another, and the flow is called laminar.

Try: Turn the valve slowly by its gold end. Watch the thread, and watch the dot on the friction curve jump from one law to the other.

Speed the water up and at some point the thread shakes, breaks and fills the pipe with color. Reynolds found that the change depends on the speed \(U\), the width \(d\) and the viscosity \(\nu\) only through \(Re=Ud/\nu\). A narrow pipe with fast water behaves like a wide pipe with slow water.

There is no sharp edge at which laminar flow becomes impossible. In a very calm and smooth apparatus it has been kept up to \(Re\) of many tens of thousands. A disturbance is needed, and the question is whether it survives. Below about \(1800\) it soon fades. Above that it can live on as a puff, a patch of turbulence some twenty diameters long that drifts with the water.

A puff may suddenly die, or it may split in two. In 2011 careful experiments found that the two are equally likely at \(Re\approx2040\). Above that number turbulence spreads faster than it dies, and it can last for ever.

Turbulence costs effort. The mixing carries fast water to the wall, so the wall pulls harder. At \(Re=10{,}000\) the pressure drop is almost five times what laminar flow would need.""",
 r"""ガラス管に水をゆっくり流し、中央に染料の糸を送り込みます。糸は端から端までまっすぐに流れます。水は互いに滑り合う層になって動いていて、これを層流といいます。

試す：弁を、金色の端を持ってゆっくり回してください。染料の糸と、摩擦の曲線の上の点が一方の法則からもう一方へ移るようすを見てください。

水を速くしていくと、あるところで糸が震え、ちぎれて、管が色で満たされます。レイノルズは、この変化が速さ \(U\)、直径 \(d\)、動粘性係数 \(\nu\) に、\(Re=Ud/\nu\) という組み合わせだけでよることを見つけました。細い管の速い水は、太い管の遅い水と同じように振る舞います。

層流がそこから先はありえない、というはっきりした境目はありません。とても静かでなめらかな装置では、\(Re\) が数万になっても層流が保たれた例があります。乱流になるには乱れが必要で、問題はそれが生き残るかどうかです。約 \(1800\) より下では、乱れはすぐに消えます。それより上では、パフと呼ばれる、直径の 20 倍ほどの長さの乱れたかたまりとして生き続け、水と一緒に流れていきます。

パフは突然消えることもあれば、2 つに分裂することもあります。2011 年の精密な実験で、\(Re\approx2040\) のとき両者が同じ割合で起こることがわかりました。それより上では、乱流は消えるより速く広がり、いつまでも続くことができます。

乱流には余分な力が必要です。かき混ぜによって速い水が壁まで運ばれるので、壁が水をより強く引き止めます。\(Re=10{,}000\) では、圧力損失は層流の場合の 5 倍近くになります。""",
 [('Reynolds number','レイノルズ数',r"Re=\frac{U\,d}{\nu}"),
  ('Laminar profile','層流の速度分布',r"u(r)=2U\left(1-\frac{r^2}{R^2}\right)"),
  ('Pressure drop over a length','長さ L での圧力損失',r"\Delta p=f\,\frac Ld\,\frac{\rho U^2}2"),
  ('Laminar friction','層流の摩擦',r"f=\frac{64}{Re}"),
  ('Turbulent friction, smooth pipe','乱流の摩擦（なめらかな管）',r"\frac1{\sqrt f}=2\log_{10}\!\left(Re\sqrt f\right)-0.8")],
 r"Water at \(20\) °C has \(\nu=1.0\times10^{-6}\) m²/s. In a pipe \(2\) cm wide at \(10\) cm/s, \(Re=0.1\cdot0.02/10^{-6}=2000\), just at the edge. At \(50\) cm/s, \(Re=10{,}000\). Turbulent friction gives \(f=0.031\), against \(64/10{,}000=0.0064\) for laminar flow, a ratio of \(4.8\).",
 r"\(20\) °C の水では \(\nu=1.0\times10^{-6}\) m²/s です。直径 \(2\) cm の管を毎秒 \(10\) cm で流れると \(Re=0.1\cdot0.02/10^{-6}=2000\) で、ちょうど境目です。毎秒 \(50\) cm では \(Re=10{,}000\) になります。乱流の摩擦係数は \(f=0.031\) で、層流なら \(64/10{,}000=0.0064\) なので、その比は \(4.8\) です。",
 r"The number \(2040\) belongs to round pipes with the diameter as the width. Other shapes have their own values, and a jet or a wake becomes unsteady at far lower ones. Between about \(1800\) and \(2900\) no single friction factor applies: calm and turbulent stretches follow one another, and the dotted line in the graph is only a guide.",
 r"\(2040\) という値は、幅として直径をとった円管のものです。ほかの形にはそれぞれの値があり、噴流や物体の後ろの流れは、ずっと小さい値で不安定になります。約 \(1800\) から \(2900\) の間では、摩擦係数は 1 つに決まりません。穏やかな区間と乱れた区間が交互に現れるので、グラフの点線は目安にすぎません。",
 'Honey runs through a wide pipe without a trace of turbulence, even when it is pushed hard. Why?',
 'はちみつは、強く押しても、太い管の中をまったく乱れずに流れます。なぜですか？',
 r"Its viscosity is thousands of times that of water. \(Re=Ud/\nu\) stays far below 2000 at any speed one can reach, so friction smooths out every disturbance.",
 r"粘性が水の何千倍もあるからです。実際に出せるどんな速さでも \(Re=Ud/\nu\) は 2000 よりずっと小さく、摩擦がどんな乱れもならしてしまいます。",
 [p('lre',r'Reynolds number, \(\log_{10}Re\)',r'レイノルズ数 \(\log_{10}Re\)',2.7,4.3,0.01,3.7)]),
L('tu-cascade','2. Big whirls have little whirls: the cascade','2. 大きな渦の中の小さな渦：カスケード',
 r"""This box holds a turbulent flow computed from the equations of motion. It is stirred at the largest scale, and the stirring is balanced by friction. A turbulent flow is a mixture of eddies of all sizes, and here they are sorted.

Try: Press the button to dive from the largest eddies to the smallest, or drag the gold point along the spectrum. Then show all sizes at once.

Take an eddy of size \(\ell\) whose water moves at speed \(u_\ell\). It turns over in a time of about \(\ell/u_\ell\), and in that time it hands on most of its energy \(u_\ell^2\) to smaller eddies. The energy passed down each second is therefore about \(u_\ell^3/\ell\). In a steady flow this rate, called \(\varepsilon\), must be the same at every size, since nothing piles up on the way.

So \(u_\ell\approx(\varepsilon\ell)^{1/3}\). Smaller eddies are slower, but they turn faster. Written for the energy in each wavenumber \(k\), the same argument gives \(E(k)\) proportional to \(k^{-5/3}\). In the sea and the wind this law holds over a thousandfold range of sizes.

The cascade ends where an eddy loses its energy to friction as fast as it turns. That happens near Kolmogorov’s length \(\eta=(\nu^3/\varepsilon)^{1/4}\). Viscosity does not decide how much energy is lost, only how small the eddies must become to lose it.

The box on view is a modest flow. Its largest eddies are only some forty times \(\eta\), so its spectrum follows the slope \(-\tfrac53\) over a short stretch and then falls away.""",
 r"""この箱には、運動方程式を解いて得た乱流が入っています。最も大きな渦をかき混ぜ続け、それが摩擦とつり合っています。乱流はあらゆる大きさの渦が混ざったもので、ここではそれを大きさごとに分けて見せます。

試す：ボタンを押して最大の渦から最小の渦へ進むか、金色の点をスペクトルに沿ってドラッグしてください。それから、すべての大きさを一度に表示してください。

大きさ \(\ell\) の渦の中で、水が速さ \(u_\ell\) で動いているとします。渦は約 \(\ell/u_\ell\) の時間で 1 回転し、その間に、エネルギー \(u_\ell^2\) の大部分を、より小さな渦へ渡します。したがって、1 秒間に渡されるエネルギーはおよそ \(u_\ell^3/\ell\) です。定常な流れでは途中にたまることがないので、この量 \(\varepsilon\) はどの大きさでも同じでなければなりません。

よって \(u_\ell\approx(\varepsilon\ell)^{1/3}\) です。小さい渦ほど遅いのですが、回転は速くなります。同じ議論を波数 \(k\) ごとのエネルギーで書くと、\(E(k)\) は \(k^{-5/3}\) に比例します。海や風の中では、この法則が 1000 倍もの大きさの幅にわたって成り立ちます。

カスケードが終わるのは、渦が 1 回転する間にエネルギーを摩擦で失ってしまうところです。それはコルモゴロフの長さ \(\eta=(\nu^3/\varepsilon)^{1/4}\) の近くで起こります。粘性が決めるのは、失われるエネルギーの量ではなく、失われるまでに渦がどこまで小さくならなければならないかです。

ここに示した箱の流れは、控えめなものです。最大の渦でも \(\eta\) の 40 倍ほどしかないので、スペクトルが傾き \(-\tfrac53\) に沿うのは短い範囲だけで、その先は急に落ちていきます。""",
 [('Energy passed down','渡されるエネルギー',r"\varepsilon\approx\frac{u_\ell^3}{\ell}"),
  ('Speed of an eddy','渦の速さ',r"u_\ell\approx(\varepsilon\,\ell)^{1/3}"),
  ('Time for one turn','1 回転の時間',r"t_\ell\approx\frac{\ell}{u_\ell}\approx\varepsilon^{-1/3}\,\ell^{2/3}"),
  ('Spectrum','スペクトル',r"E(k)\approx1.5\,\varepsilon^{2/3}\,k^{-5/3}"),
  ('Smallest scale','最小の長さ',r"\eta=\left(\frac{\nu^3}{\varepsilon}\right)^{1/4}")],
 r"Stir a cup of coffee so that \(\varepsilon\approx0.01\) watts are lost in each kilogram. With \(\nu=10^{-6}\) m²/s, \(\eta=(10^{-18}/10^{-2})^{1/4}=10^{-4}\) m, a tenth of a millimeter. An eddy \(1\) cm across moves at \((0.01\cdot0.01)^{1/3}\approx0.046\) m/s and turns in about \(0.2\) s. One of \(1\) mm turns in \(0.046\) s.",
 r"コーヒーをかき混ぜて、1 キログラムあたり \(\varepsilon\approx0.01\) ワットが失われるとします。\(\nu=10^{-6}\) m²/s なので \(\eta=(10^{-18}/10^{-2})^{1/4}=10^{-4}\) m、つまり 0.1 ミリメートルです。大きさ \(1\) cm の渦は \((0.01\cdot0.01)^{1/3}\approx0.046\) m/s で動き、約 \(0.2\) 秒で 1 回転します。\(1\) mm の渦は \(0.046\) 秒で回ります。",
 r"An eddy is not an object with an edge. Here it means the part of the flow that varies over a certain length, picked out with a filter one octave wide. The cascade is also an average: at any moment some energy travels the other way, and the loss is gathered in small, intense patches. In thin layers, such as large-scale weather, energy can even move toward larger sizes.",
 r"渦は縁のはっきりした物体ではありません。ここでは、流れのうちある長さで変化する部分を、幅 1 オクターブのフィルターで取り出したものを渦と呼んでいます。また、カスケードは平均の話です。どの瞬間にも、逆向きに移るエネルギーがあり、損失は小さく激しい場所に集中しています。大規模な気象のような薄い層では、エネルギーが大きい方へ移ることさえあります。",
 'Two identical tanks are stirred with the same power, one filled with water and one with a liquid sixteen times as viscous. Both are turbulent. In which is more energy turned into heat each second?',
 '同じ形の 2 つの水槽を、同じ仕事率でかき混ぜます。一方は水、もう一方は 16 倍粘りけのある液体で、どちらも乱流です。1 秒間に多くのエネルギーが熱になるのはどちらですか？',
 r"The same in both. In a steady state the loss equals the power put in. The difference is in the smallest eddies: \(\eta\) grows like \(\nu^{3/4}\), so they are \(16^{3/4}=8\) times as large in the thicker liquid.",
 r"どちらも同じです。定常状態では、損失は加えた仕事率に等しくなります。違うのは最小の渦です。\(\eta\) は \(\nu^{3/4}\) に比例するので、粘りけのある液体では \(16^{3/4}=8\) 倍の大きさになります。",
 [p('lk',r'Eddy size, \(\log_2k\) (large to small)',r'渦の大きさ \(\log_2k\)（大から小へ）',0.4,4,0.05,1.6),c('view','Show','表示',0,1,1,0,[['One size','1 つの大きさ'],['All sizes','すべての大きさ']])]),
L('tu-wall','3. The law of the wall','3. 壁法則',
 r"""Water that touches a wall does not move. A few centimeters away it may rush past. Almost all of that change is squeezed into a very thin layer, and it is there that ships, aircraft and pipelines meet most of their friction.

Try: Drag the wire up from the wall and watch the straight lines of bubbles turn into streaks. Then change the speed of the water: the millimeters change, the picture does not.

The wall is pulled along by a force per area \(\tau_w\). From it and the density comes a speed that is typical of the layer, the friction speed \(u_\tau=\sqrt{\tau_w/\rho}\). Together with \(\nu\) it sets a length, \(\nu/u_\tau\). Measure speeds and distances in these two units, call them \(u^+\) and \(y^+\), and flows of every speed and size fall on one curve.

Closest to the wall, up to \(y^+\approx5\), friction smooths the motion and the speed grows in proportion to the distance: \(u^+=y^+\). Beyond \(y^+\approx30\) eddies do the mixing. Their size is limited by the distance to the wall, and this makes the speed grow as a logarithm. Ludwig Prandtl and Theodore von Kármán found this law around 1930.

In the buffer layer between them the flow is at its wildest. Long streaks of slow and fast water lie side by side, about \(100\) wall units apart. They were first photographed in the 1960s with rows of hydrogen bubbles, as in this figure. Now and then a slow streak lifts away from the wall and breaks up, and this keeps the turbulence alive.""",
 r"""壁に触れている水は動きません。数センチメートル離れたところでは、勢いよく流れているかもしれません。この変化のほとんどは、ごく薄い層に押し込められています。船や航空機やパイプラインが受ける摩擦の大部分は、そこで生まれます。

試す：電線を壁からドラッグして持ち上げ、まっすぐな気泡の線が筋に変わるのを見てください。次に、水の速さを変えてください。ミリメートルの値は変わりますが、図は変わりません。

壁は、単位面積あたり \(\tau_w\) の力で流れの向きに引かれます。この力と密度から、この層に特有の速さ、摩擦速度 \(u_\tau=\sqrt{\tau_w/\rho}\) が決まります。さらに \(\nu\) と組み合わせると、長さ \(\nu/u_\tau\) が決まります。速さと距離をこの 2 つの単位で測り、\(u^+\)、\(y^+\) と書くと、どんな速さや大きさの流れも 1 本の曲線に乗ります。

壁に最も近い \(y^+\approx5\) までのところでは、摩擦が動きをならし、速さは距離に比例して増えます。つまり \(u^+=y^+\) です。\(y^+\approx30\) より先では、渦が流れをかき混ぜます。渦の大きさは壁までの距離で制限されるので、速さは対数的に増えます。この法則は、ルートヴィヒ・プラントルとセオドア・フォン・カルマンが 1930 年ごろに見いだしました。

その間の遷移層では、流れが最も激しく乱れます。遅い水と速い水の長い筋が、約 \(100\) 壁単位の間隔で並びます。この図のように水素の気泡の列を使って、1960 年代に初めて写真に撮られました。ときどき遅い筋が壁から浮き上がって崩れ、それが乱流を保ち続けます。""",
 [('Friction speed','摩擦速度',r"u_\tau=\sqrt{\frac{\tau_w}{\rho}}"),
  ('Wall units','壁単位',r"\begin{aligned}u^+&=u/u_\tau\\y^+&=y\,u_\tau/\nu\end{aligned}"),
  ('Viscous sublayer','粘性底層',r"u^+=y^+\ \text{ for }\ y^+\lesssim5"),
  ('Law of the wall','壁法則',r"u^+=\frac1{0.41}\ln y^++5.2"),
  ('Spacing of the streaks','筋の間隔',r"\lambda\approx100\,\frac{\nu}{u_\tau}")],
 r"Water flows at \(0.5\) m/s in the middle of a channel \(10\) cm high. The friction speed is about \(2.2\) cm/s, so one wall unit is \(10^{-6}/0.022\approx45\) µm. The viscous sublayer is then only \(0.2\) mm thick, and the streaks lie about \(4.5\) mm apart. At ten times the speed both shrink to about an eighth.",
 r"高さ \(10\) cm の水路の中央を、水が毎秒 \(0.5\) m で流れています。摩擦速度は約 \(2.2\) cm/s なので、1 壁単位は \(10^{-6}/0.022\approx45\) µm です。粘性底層の厚さはわずか \(0.2\) mm、筋の間隔は約 \(4.5\) mm です。速さを 10 倍にすると、どちらも約 8 分の 1 に縮みます。",
 r"The law describes the average over a long time, over a smooth wall, and close to it. Roughness taller than about five wall units shifts the logarithm down, and near the middle of a channel or the edge of a boundary layer the profile departs from it. The two constants come from measurement, and careful experiments still differ by a few percent.",
 r"この法則は、なめらかな壁の近くでの、長い時間の平均を表します。およそ 5 壁単位より高いでこぼこがあると対数の線は下にずれ、水路の中央や境界層の外縁の近くでは分布が法則から外れます。2 つの定数は測定から得たもので、精密な実験の間でもまだ数パーセントの違いがあります。",
 r"Between \(y^+=50\) and \(y^+=500\) the average speed rises by some amount. By how much does it rise between \(y^+=500\) and \(y^+=5000\), if the logarithm still holds?",
 r"\(y^+=50\) から \(y^+=500\) までの間に、平均速度はある量だけ増えます。対数の法則が成り立つとすると、\(y^+=500\) から \(y^+=5000\) までの間にはどれだけ増えますか？",
 r"By the same amount, \(\ln10/0.41\approx5.6\) friction speeds. Each tenfold step adds the same, although the second step covers ten times the distance.",
 r"同じ量、つまり摩擦速度の \(\ln10/0.41\approx5.6\) 倍だけ増えます。2 番目の区間は 10 倍も広いのに、10 倍ごとに増える量は変わりません。",
 [p('ly',r'Height of the wire, \(\log_{10}y^+\)',r'電線の高さ \(\log_{10}y^+\)',0,2.04,0.02,1.18),p('lu',r'Speed of the water, \(\log_{10}\) of m/s',r'水の速さ（m/s の \(\log_{10}\)）',-1.3,1,0.05,-0.3)])])
