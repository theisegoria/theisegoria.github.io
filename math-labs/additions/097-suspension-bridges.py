# Addition by hand: suspension bridges (exec'd by build.py). Labs 1 and 2 are 3D.
add_expansion('suspension-bridges','Suspension bridges: cables, decks and flutter','吊り橋：ケーブル、床版、フラッター',r"""A suspension bridge hangs its deck from two cables draped over towers and tied back into the ground. The cable is in pure tension, so it takes whatever shape makes its load and its pull balance at every point: a parabola under a level deck, a catenary under its own weight, and for a real bridge something between the two that differs from the parabola by well under one per cent of the sag.

That shape fixes everything else. The horizontal pull is the load times the span squared over eight times the sag, so halving the sag doubles the force the anchorages must hold, and the towers carry the vertical part down to the foundations.

The same tension is also the stiffness that makes the deck vibrate, which is why the longest spans, Akashi Kaikyō at 1991 m among them, sway with periods of several seconds, and why the open, flexible deck of the 853 m Tacoma Narrows Bridge could be twisted apart by a 19 m/s wind in November 1940. These experiments find the cable’s shape and forces, take the deck’s vibration modes apart, and follow the twisting motion as the wind’s damping turns negative.""",r"""吊り橋は、塔に掛け渡して地中に留めた 2 本のケーブルから床版を吊ります。ケーブルは純粋な引張だけを受けるので、どの点でも荷重と引張がつり合う形をとります。水平な床版の下では放物線、自重だけならカテナリーになり、実際の橋ではその中間の形になりますが、放物線との違いはサグの 1% よりずっと小さくなります。

その形がほかのすべてを決めます。水平方向の引張は荷重と径間の 2 乗の積をサグの 8 倍で割ったものなので、サグを半分にするとアンカレイジが支える力は 2 倍になり、塔はその鉛直成分を基礎まで運びます。

同じ張力は床版を振動させる剛性でもあります。そのため 1991 m の明石海峡大橋をはじめとする最長の吊り橋は数秒以上の周期で揺れ、853 m のタコマナローズ橋の開いた柔らかい床版は、1940 年 11 月に 19 m/s の風でねじり壊されました。ここでの実験では、ケーブルの形と力を求め、床版の振動モードを分解し、風による減衰が負になってねじれが成長する様子を追います。""",'engineering','Statics and structural mechanics, second-order differential equations, damped oscillation','静力学と構造力学、2 階の微分方程式、減衰振動','K. Y. Billah and R. H. Scanlan · Resonance, Tacoma Narrows bridge failure, and undergraduate physics textbooks, American Journal of Physics 59, 118 (1991)','https://doi.org/10.1119/1.16590',[
L('suspension-cable','1. The main cable: parabola, catenary and the forces','1. 主ケーブル：放物線、カテナリー、そして力',
 r"""Cut out a piece of cable. It can only pull along itself, so the horizontal part of its tension, \(H\), is the same everywhere, and the vertical part grows by exactly the load hung below the piece. That gives \(Hy^{\prime\prime}=w\).

Try: Halve the sag ratio and watch the horizontal pull double, then shift the load from the deck to the cable’s own weight.

When the load is the deck, spread evenly along the span, the cable is a parabola, and requiring it to sag by \(f\) over the span \(L\) fixes \(H=wL^2/8f\). When the load is the cable’s own weight, spread along its length, the same balance gives the catenary.

The tension \(T=H\sqrt{1+y^{\prime 2}}\) is least at midspan and largest where the cable meets the towers. Over each saddle the backstay pulls with the same \(H\), so the tower is pushed straight down and the anchorage must hold the backstay’s full pull.""",
 r"""ケーブルの一部を切り出して考えます。ケーブルは自分に沿った向きにしか引けないので、張力の水平成分 \(H\) はどこでも同じで、鉛直成分はその部分の下に吊られた荷重の分だけちょうど増えます。そこから \(Hy^{\prime\prime}=w\) が得られます。

試す：サグ比を半分にして、水平方向の引張が 2 倍になるのを見てください。次に、荷重をケーブルの自重のほうへ移してください。

荷重が径間に均等に広がった床版なら、ケーブルは放物線になり、径間 \(L\) でサグ \(f\) だけ垂れることから \(H=wL^2/8f\) が決まります。荷重がケーブル自身の重さで、長さに沿って広がっているなら、同じつり合いからカテナリーが得られます。

張力 \(T=H\sqrt{1+y^{\prime 2}}\) は中央で最も小さく、ケーブルが塔に達するところで最も大きくなります。各サドルの上ではバックステイが同じ \(H\) で引くので、塔はまっすぐ下へ押され、アンカレイジはバックステイの引張をすべて支えなければなりません。""",
 [('Balance of the cable','ケーブルのつり合い',r"Hy''=w_d+w_c\sqrt{1+y^{\prime 2}}"),
  ('Parabola','放物線',r"y=\frac{4f}{L^2}x^2,\quad H=\frac{wL^2}{8f}"),
  ('Catenary','カテナリー',r"y_{\rm cat}=a\Bigl(\cosh\frac{x}{a}-1\Bigr),\ a=\frac{H}{w}"),
  ('Greatest tension','最大の張力',r"T_{\max}=H\sqrt{1+16n^2}"),
  ('Length of the cable','ケーブルの長さ',r"\begin{aligned}s&=L\Bigl(1+\tfrac83n^2-\tfrac{32}{5}n^4+\cdots\Bigr)\\\ n&=\frac{f}{L}\end{aligned}")],
 r'Take a 1280 m main span, the length of the Golden Gate Bridge’s, with a sag ratio \(n=0.11\) (sag 140.8 m) and a deck load of 200 kN/m on each cable. Then \(H=200\times1280^2/(8\times140.8)=290.9\) MN. At the towers the cable slopes at \(\tan\theta=4n=0.44\), so \(T_{\max}=290.9\sqrt{1.1936}=317.8\) MN. The cable is 1320.18 m long against 1320.10 m from the first two terms of the series. Carried as a catenary under its own weight instead, the cable would depart from the parabola by at most 0.55 m, close to \(fn^2/3=0.57\) m.',
 r'ゴールデンゲートブリッジの中央径間と同じ 1280 m の径間で、サグ比 \(n=0.11\)（サグ 140.8 m）、ケーブル 1 本あたり 200 kN/m の床版荷重を考えます。すると \(H=200\times1280^2/(8\times140.8)=290.9\) MN です。塔ではケーブルの傾きが \(\tan\theta=4n=0.44\) なので、\(T_{\max}=290.9\sqrt{1.1936}=317.8\) MN になります。ケーブルの長さは 1320.18 m で、級数の最初の 2 項からは 1320.10 m です。代わりに自重によるカテナリーとして吊ると、ケーブルは放物線から最大 0.55 m ずれ、\(fn^2/3=0.57\) m に近い値になります。',
 r'The deck load is taken as uniform and the deck’s bending stiffness, which spreads concentrated loads along the span, is ignored. The backstays are drawn straight and unloaded, with the side spans carried on piers; on many bridges the side spans also hang from the cable. The proportions (deck 30 m wide, towers, clearance) are typical rather than those of a particular bridge, and the load per cable is illustrative. Span figures: Golden Gate Bridge 1280 m, Akashi Kaikyō Bridge 1991 m.',
 r'床版の荷重は一様とし、集中荷重を径間に沿って広げる床版の曲げ剛性は無視しています。バックステイはまっすぐで荷重を受けないものとし、側径間は橋脚で支えて描いています。多くの橋では側径間もケーブルから吊られています。比率（幅 30 m の床版、塔、桁下の高さ）は特定の橋ではなく典型的な値で、ケーブル 1 本あたりの荷重は説明のための値です。径間の値：ゴールデンゲートブリッジ 1280 m、明石海峡大橋 1991 m。',
 'Why does a shallower cable need bigger anchorages?','浅いケーブルほど大きなアンカレイジが必要になるのはなぜですか？',
 r'The cable must hold up the whole load with the vertical part of its tension, and a flatter cable has a smaller slope, so it needs a larger horizontal pull to produce the same vertical force: \(H=wL^2/8f\) grows as the sag shrinks, and the anchorage resists that pull.',
 r'ケーブルは張力の鉛直成分で荷重全体を支えなければなりません。平らなケーブルほど傾きが小さいので、同じ鉛直力を生むにはより大きな水平の引張が必要です。\(H=wL^2/8f\) はサグが小さくなるほど大きくなり、アンカレイジがその引張に抵抗します。',
 [p('L',r'Main span \(L\) (m)',r'中央径間 \(L\)（m）',300,2000,10,1280),p('n',r'Sag ratio \(n=f/L\)',r'サグ比 \(n=f/L\)',0.06,0.16,0.002,0.11),p('s',r'Share of load that is cable weight',r'荷重のうちケーブル自重の割合',0,1,0.05,0),p('w',r'Load per cable \(w\) (kN/m)',r'ケーブル 1 本あたりの荷重 \(w\)（kN/m）',50,400,10,200)]),
L('deck-modes','2. Deck modes: vertical and torsional','2. 床版のモード：鉛直とねじれ',
 r"""A suspended span is a taut string: the cable tension pulls a displaced deck back, and its mass resists. An antisymmetric mode, with a node at midspan, lifts one half as the other falls and does not change the cable’s length, so it vibrates exactly like a string, at \(\omega=(2j\pi/L)c\).

Try: Step through the vertical and the torsional modes, and change the sag ratio to see how the frequencies respond.

A symmetric mode would have to stretch the cable, and a steel cable resists stretching strongly; Irvine’s parameter \(\lambda^2\) measures how strongly. Once \(\lambda^2>4\pi^2\), as on every real bridge, the lowest mode is antisymmetric.

Because the cable carries the bridge’s weight, \(c^2=gL^2/8f\), and the first antisymmetric frequency is \(\sqrt{g/8f}\), like a pendulum of length \(8f/4\pi^2\), whatever the bridge weighs. Twisting uses the same equations, with the two cables moving in opposite directions.""",
 r"""吊られた径間は張った弦です。ケーブルの張力が変位した床版を引き戻し、質量がそれに逆らいます。中央に節をもつ逆対称モードでは、半分が上がるともう半分が下がり、ケーブルの長さは変わらないので、弦とまったく同じように \(\omega=(2j\pi/L)c\) で振動します。

試す：鉛直とねじれのモードを順に選び、サグ比を変えて、振動数がどう変わるかを見てください。

対称モードはケーブルを伸ばさなければならず、鋼のケーブルは伸びに強く抵抗します。アーヴァインのパラメータ \(\lambda^2\) がその強さを測ります。実際のすべての橋のように \(\lambda^2>4\pi^2\) になると、最も低いモードは逆対称になります。

ケーブルが橋の重さを支えているので \(c^2=gL^2/8f\) であり、最初の逆対称モードの振動数は、橋の重さによらず \(\sqrt{g/8f}\) で、長さ \(8f/4\pi^2\) の振り子と同じです。ねじれも同じ方程式に従い、2 本のケーブルが逆向きに動きます。""",
 [('Antisymmetric modes','逆対称モード',r"\begin{aligned}\omega_j^{\rm anti}&=\frac{2j\pi}{L}\,c\\c^2&=\frac{2H}{m}=\frac{gL^2}{8f}\end{aligned}"),
  ('Symmetric modes','対称モード',r"\begin{aligned}\tan\frac{\beta}{2}&=\frac{\beta}{2}-\frac{4}{\lambda^2}\Bigl(\frac{\beta}{2}\Bigr)^3\\\beta&=\frac{\omega L}{c}\end{aligned}"),
  ('Irvine’s parameter','アーヴァインのパラメータ',r"\lambda^2=\Bigl(\frac{8f}{L}\Bigr)^2\frac{EA\,L}{H\,L_e}"),
  ('Speed of twisting waves','ねじれの波の速さ',r"c_\theta=c\sqrt{2(1+\gamma)}")],
 r'For an 853 m span (the length of the 1940 Tacoma Narrows Bridge) with sag ratio 0.083, the sag is 70.8 m and the first antisymmetric vertical mode is at \(\sqrt{9.81/(8\times70.8)}=0.132\) Hz, a period of 7.6 s. With the cable at 450 MPa under dead load, \(\lambda^2=186\), and the first symmetric mode comes at \(\beta=2.76\pi\), 0.182 Hz. In torsion, with the deck adding 10% to the cables’ twisting stiffness (\(\gamma=0.1\)), every frequency is multiplied by \(\sqrt{2.2}=1.48\): the first antisymmetric torsional mode is at 0.195 Hz.',
 r'径間 853 m（1940 年のタコマナローズ橋の長さ）、サグ比 0.083 の場合、サグは 70.8 m で、最初の逆対称鉛直モードは \(\sqrt{9.81/(8\times70.8)}=0.132\) Hz、周期は 7.6 s です。死荷重でケーブルの応力が 450 MPa なら \(\lambda^2=186\) で、最初の対称モードは \(\beta=2.76\pi\)、0.182 Hz に現れます。ねじれでは、床版がケーブルのねじり剛性に 10% を加えるとすると（\(\gamma=0.1\)）、すべての振動数が \(\sqrt{2.2}=1.48\) 倍になり、最初の逆対称ねじれモードは 0.195 Hz です。',
 r'The model is Irvine’s single suspended span (H. M. Irvine, Cable Structures, MIT Press, 1981) with these assumptions: the whole weight hangs from the cables, the deck’s own bending stiffness, the towers and the side spans are ignored, \(L_e\approx L(1+8n^2)\), steel at \(E=200\) GPa and 450 MPa dead-load stress, and a mass radius of gyration \(r^2=B^2/8\) for torsion. The deck’s torsional stiffness ratio \(\gamma\) is illustrative.',
 r'モデルはアーヴァインの単一吊り径間（H. M. Irvine, Cable Structures, MIT Press, 1981）で、次を仮定しています。重さはすべてケーブルに吊られ、床版自身の曲げ剛性、塔、側径間は無視し、\(L_e\approx L(1+8n^2)\)、鋼は \(E=200\) GPa、死荷重での応力は 450 MPa、ねじれの質量の回転半径は \(r^2=B^2/8\) とします。床版のねじり剛性比 \(\gamma\) は説明のための値です。',
 'Why is the lowest mode of a long suspension bridge antisymmetric?','長い吊り橋の最も低いモードが逆対称なのはなぜですか？',
 r'A symmetric motion would make the cable longer or shorter, and steel resists that far more than the gravity stiffness resists bending the cable’s shape. The antisymmetric motion only moves length from one half to the other, so it meets only the tension stiffness and has the lower frequency.',
 r'対称な動きはケーブルを長くしたり短くしたりしますが、鋼はそれに対して、ケーブルの形を曲げることへの重力による剛性よりもはるかに強く抵抗します。逆対称な動きは長さを片側からもう片側へ移すだけなので、張力による剛性だけを受け、振動数が低くなります。',
 [p('kind','Family','族',0,1,1,1)+[[['Vertical','鉛直'],['Torsional','ねじれ']]],p('mode','Mode number','モード番号',1,6,1,1),p('L',r'Main span \(L\) (m)',r'中央径間 \(L\)（m）',300,2000,1,853),p('n',r'Sag ratio \(n=f/L\)',r'サグ比 \(n=f/L\)',0.06,0.16,0.001,0.083),p('gam',r'Deck torsional stiffness \(\gamma\)',r'床版のねじり剛性 \(\gamma\)',0,2,0.05,0.1)]),
L('torsional-flutter','3. Torsional flutter: when the wind removes the damping','3. ねじれフラッター：風が減衰を奪うとき',
 r"""A deck that twists changes the flow around it, and the flow pushes back with a moment. Part of that moment is in step with the twisting velocity, so it acts like damping, with a coefficient set by the flutter derivative \(A_2^*\).

Try: Raise the wind speed on the Tacoma section until the twist begins to grow, then try the streamlined box.

For a thin plate or a streamlined box it is ordinary damping at every speed. For a bluff open section like Tacoma Narrows’, with solid plate girders along its edges, flow separates from the leading edge and \(A_2^*\) turns positive above a certain reduced speed: the wind then feeds energy into every cycle. When that input exceeds what the structure dissipates, the net damping is negative and any twist grows exponentially. This is self-excited motion at the bridge’s own frequency, not resonance with a periodic forcing such as vortex shedding.""",
 r"""ねじれる床版はまわりの流れを変え、流れはモーメントで押し返します。そのモーメントの一部はねじれの角速度とそろっているので減衰のようにはたらき、その係数はフラッター微係数 \(A_2^*\) で決まります。

試す：タコマの断面で、ねじれが大きくなり始めるまで風速を上げてください。次に、流線形の箱桁で試してください。

薄い板や流線形の箱桁では、それはどの風速でも普通の減衰です。タコマナローズ橋のように、縁に沿って板状のガーダーをもつ鈍い開いた断面では、前縁で流れがはく離し、ある換算風速を超えると \(A_2^*\) が正になります。そのとき風は 1 周期ごとにエネルギーを送り込みます。その入力が構造の散逸を上回ると、正味の減衰は負になり、どんなねじれも指数関数的に成長します。これは橋自身の振動数で起こる自励振動で、渦の放出のような周期的な力との共振ではありません。""",
 [('Twisting in the wind','風の中のねじれ',r"\begin{aligned}&I\bigl(\ddot\theta+2\zeta_s\omega\dot\theta+\omega^2\theta\bigr)\\&\quad=\tfrac12\rho U^2B^2\Bigl(KA_2^*\frac{B\dot\theta}{U}+K^2A_3^*\theta\Bigr)\\&K=\frac{B\omega}{U}\end{aligned}"),
  ('Net damping','正味の減衰',r"\zeta=\zeta_s-\frac{\rho B^4A_2^*}{4I}"),
  ('Growth or decay','成長または減衰',r"\theta(t)=\theta_0e^{-\zeta\omega t}\cos\omega t")],
 r'Take the Tacoma Narrows deck: \(B=11.9\) m, torsional frequency 0.2 Hz, an estimated \(I=1.6\times10^5\ \mathrm{kg\,m^2/m}\), so \(\rho B^4/4I=1/26.1\). With 0.5% structural damping, the net damping reaches zero when \(A_2^*=0.130\), which on this section’s curve happens at a reduced speed \(U/fB=7.98\): \(U_c=19.0\) m/s, the wind of 7 November 1940. At 24 m/s the net damping is \(-0.26\%\) and the twist doubles every 209 s. Doubling the structural damping to 1% only raises the onset to 28.5 m/s. Vortex shedding from the 2.44 m girders at 19 m/s, with a Strouhal number of 0.11, would be near 0.86 Hz, far from the 0.2 Hz of the motion.',
 r'タコマナローズ橋の床版を考えます。\(B=11.9\) m、ねじれの振動数 0.2 Hz、見積もりで \(I=1.6\times10^5\ \mathrm{kg\,m^2/m}\) とすると、\(\rho B^4/4I=1/26.1\) です。構造減衰が 0.5% なら、正味の減衰は \(A_2^*=0.130\) でゼロになり、この断面の曲線では換算風速 \(U/fB=7.98\) で起こります。すなわち \(U_c=19.0\) m/s で、1940 年 11 月 7 日の風速です。24 m/s では正味の減衰は \(-0.26\%\) で、ねじれは 209 s ごとに 2 倍になります。構造減衰を 2 倍の 1% にしても、発生風速は 28.5 m/s に上がるだけです。高さ 2.44 m のガーダーからの渦の放出は、19 m/s、ストローハル数 0.11 で約 0.86 Hz になり、運動の 0.2 Hz から遠く離れています。',
 r'Single-degree model: only torsion, linear, with \(A_3^*\) neglected so the frequency stays at 0.2 Hz. The H-section’s \(A_2^*\) is an illustrative straight line, \(0.0327(U/fB-4)\), with the shape wind-tunnel tests found for bluff open sections; its slope is chosen so that onset falls near 19 m/s, and it is not measured data. The box uses Theodorsen’s thin-plate theory with R. T. Jones’s approximation of \(C(k)\); streamlined decks can still flutter at much higher speeds when heave and twist couple. Tacoma Narrows figures (853 m span, 11.9 m deck, 2.44 m girders, 0.2 Hz, about 19 m/s or 42 mph) follow Billah and Scanlan (1991) and the Washington State Department of Transportation’s Tacoma Narrows Bridge history.',
 r'単一自由度のモデルです。ねじれだけを考え、線形とし、\(A_3^*\) を無視しているので振動数は 0.2 Hz のままです。H 形断面の \(A_2^*\) は、鈍い開いた断面について風洞試験で得られた形をもつ説明のための直線 \(0.0327(U/fB-4)\) で、発生風速が 19 m/s 付近になるよう傾きを選んでおり、測定値ではありません。箱桁にはセオドルセンの薄板理論と、R. T. ジョーンズによる \(C(k)\) の近似を使っています。流線形の床版でも、上下動とねじれが連成すると、ずっと高い風速でフラッターを起こすことがあります。タコマナローズ橋の値（径間 853 m、床版幅 11.9 m、ガーダー高さ 2.44 m、0.2 Hz、約 19 m/s すなわち 42 mph）は、Billah と Scanlan（1991）およびワシントン州運輸局のタコマナローズ橋の歴史に従っています。',
 'Was the Tacoma Narrows collapse a resonance?','タコマナローズ橋の崩壊は共振だったのですか？',
 r'Not in the textbook sense of a periodic push matching a natural frequency. The wind was steady, and the motion came from the bridge’s own twisting changing the flow so that the aerodynamic moment worked like negative damping. The amplitude grew from any small disturbance once the net damping crossed zero.',
 r'周期的な力が固有振動数に一致するという教科書的な意味では違います。風は定常で、運動は、橋自身のねじれが流れを変え、空気力のモーメントが負の減衰のようにはたらいたことから生じました。正味の減衰がゼロを横切ると、どんな小さな乱れからでも振幅が成長しました。',
 [p('U',r'Wind speed \(U\) (m/s)',r'風速 \(U\)（m/s）',0,40,0.5,26),p('zeta',r'Structural damping \(\zeta_s\) (%)',r'構造減衰 \(\zeta_s\)（%）',0.2,3,0.1,0.5),p('sec','Deck section','床版の断面',0,1,1,0)+[[['H-section (Tacoma)','H 形断面（タコマ）'],['Streamlined box','流線形の箱桁']]]])])
