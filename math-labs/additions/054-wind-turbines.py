# Addition by hand: wind turbines (exec'd by build.py). Labs 1 and 3 are 3D.
add_expansion('wind-turbines','Wind turbines: how much of the wind can be caught','風力タービン：風をどれだけ捕まえられるか',r"""A wind turbine takes energy out of moving air by slowing it down. That simple fact sets a hard limit: if the rotor stopped the air completely there would be no flow through it at all, and if it did not slow the air there would be nothing to extract.

In 1919 Albert Betz showed that the best compromise slows the wind to two thirds of its speed at the rotor and captures 16/27, or 59.3%, of the power in the wind passing through the rotor’s area, whatever the design. Real blades approach that limit closely: modern turbines reach about 80% of it.

They do it with long, slender, twisted blades turning so that their tips move seven or eight times faster than the wind, which is also why the biggest turbines turn so slowly. These experiments follow the air through the stream tube of a turbine, design a blade by blade element momentum theory, and watch the helical wake its tips leave behind.""",r"""風力タービンは、動く空気を遅くすることでそのエネルギーを取り出します。この単純な事実が厳しい限界を決めます。ローターが空気を完全に止めてしまえば、そもそもローターを通る流れがなくなり、空気を遅くしなければ取り出すものがありません。

1919 年、アルベルト・ベッツは、最良の折り合いではローターで風を 3 分の 2 の速さまで遅くし、設計によらず、ローターの面積を通る風のパワーの 16/27、すなわち 59.3% を取り込めることを示しました。実際のブレードはこの限界にかなり近づき、現代の風車はその約 80% に達します。

それを可能にしているのは、翼端が風の 7 倍から 8 倍の速さで動くように回る、長く細くねじれたブレードです。そのため最も大きな風車ほどゆっくり回ります。ここでの実験では、風車の流管の中で空気を追い、翼素運動量理論でブレードを設計し、翼端が残すらせん状の後流を見ます。""",'engineering','Momentum and energy conservation, airfoils and lift, Bernoulli’s equation','運動量とエネルギーの保存、翼型と揚力、ベルヌーイの式','J. F. Manwell, J. G. McGowan and A. L. Rogers · Wind Energy Explained: Theory, Design and Application, 2nd edition, Wiley (2009)','https://www.wiley.com/en-us/Wind+Energy+Explained%3A+Theory%2C+Design+and+Application%2C+2nd+Edition-p-9780470015001',[
L('betz-streamtube','1. The Betz limit: the stream tube','1. ベッツの限界：流管',
 r"""Follow the air that passes through the rotor. Upstream it moves at \(U\); at the rotor it has slowed to \(U(1-a)\), and far behind to \(U(1-2a)\), where \(a\) is the axial induction factor. The tube of air widens as it slows, because the same mass flows through every cross-section.

Try: Change the axial induction factor a, watch the tube of air widen, and find the peak of the power.

The force on the air is the drop in its momentum and the power taken is that force times the speed at the rotor, which gives \(C_P=4a(1-a)^2\). It is largest at \(a=1/3\), where the wake moves at a third of the wind speed and the tube has doubled its area: \(C_P=16/27\). Asking for more slowing makes the air spill around the rotor instead of through it.""",
 r"""ローターを通り抜ける空気を追いかけます。上流では空気は \(U\) で動き、ローターでは \(U(1-a)\)、はるか後ろでは \(U(1-2a)\) に遅くなります。\(a\) は軸方向誘導係数です。同じ質量がどの断面も流れるので、空気の管は遅くなるにつれて太くなります。

試す：軸方向誘導係数 a を変え、空気の管が太くなる様子を見て、パワーの最大を見つけてください。

空気にはたらく力は運動量の減少で、取り出すパワーはその力とローターでの速さの積なので、\(C_P=4a(1-a)^2\) となります。これは \(a=1/3\) で最大になり、そのとき後流は風速の 3 分の 1 で動き、管の面積は 2 倍になっていて、\(C_P=16/27\) です。それ以上遅くしようとすると、空気はローターを通らずに周りへあふれ出ます。""",
 [('Power coefficient','パワー係数',r"C_P=\frac{P}{\tfrac12\rho AU^3}=4a(1-a)^2"),
  ('Thrust coefficient','推力係数',r"C_T=4a(1-a)"),
  ('Betz limit','ベッツの限界',r"\max C_P=\frac{16}{27}\approx0.593\ \text{at}\ a=\tfrac13"),
  ('Widening of the tube','管の広がり',r"\frac{A_{\rm wake}}{A}=\frac{1-a}{1-2a}"),
  ('Speed along the axis','軸に沿った速さ',r"\frac{u(x)}{U}=1-a\Bigl(1+\frac{x}{\sqrt{x^2+R^2}}\Bigr)")],
 r'For a rotor of radius 60 m in a 10 m/s wind, the air passing through the disc carries \(\tfrac12\times1.225\times\pi\times60^2\times10^3=6.93\) MW. At the Betz optimum the rotor takes 16/27 of it, 4.11 MW; the wind leaves at 3.3 m/s in a tube of twice the rotor’s area, and the thrust coefficient is \(8/9\), a force of about 610 kN on the tower top. On the axis one radius ahead of the rotor, the wind has already slowed to \(\bigl(1-\tfrac13(1-1/\sqrt2)\bigr)U=0.902\,U\).',
 r'半径 60 m のローターに 10 m/s の風が当たると、円盤を通る空気は \(\tfrac12\times1.225\times\pi\times60^2\times10^3=6.93\) MW を運んでいます。ベッツの最適点でローターはその 16/27、4.11 MW を取り出します。風は 3.3 m/s でローターの 2 倍の面積の管から出ていき、推力係数は \(8/9\)、タワーの上端には約 610 kN の力がかかります。軸上では、ローターの 1 半径前で速さはすでに \(1-\tfrac13(1-1/\sqrt2)=0.902\,U\) まで下がっています。',
 r'The actuator disc ignores the blades, the rotation of the wake and viscous mixing; above \(a\approx0.4\) the simple momentum balance fails and real rotors enter a turbulent wake state. The tube is drawn from the velocity on its axis, which is exact for a uniformly loaded disc only on the axis itself. The turbine is a generic three-bladed design; the smoke speed is slowed for viewing.',
 r'作動円盤はブレード、後流の回転、粘性による混合を無視しています。\(a\approx0.4\) より上では単純な運動量の釣り合いが成り立たず、実際のローターは乱流後流の状態に入ります。管は軸上の速度から描いていて、一様に荷重のかかった円盤について厳密なのは軸上だけです。風車は一般的な 3 枚羽根の設計で、煙の速さは見やすいように遅くしています。',
 'Why can no turbine extract all of the wind’s energy?','どんな風車も風のエネルギーをすべて取り出せないのはなぜですか？',
 r'To take all the energy the air would have to leave at zero speed, but then no air could pass through the rotor to be replaced. The power is the product of the force (which grows as the air is slowed) and the flow through the disc (which shrinks), and that product peaks when the air is slowed by a third at the rotor.',
 r'すべてのエネルギーを取り出すには空気が速さゼロで出ていかなければなりませんが、そうなると新しい空気がローターを通り抜けられません。パワーは、力（空気を遅くするほど大きくなる）と円盤を通る流量（小さくなる）の積で、その積はローターで空気を 3 分の 1 遅くしたとき最大になります。',
 [p('a',r'Axial induction \(a\)',r'軸方向誘導係数 \(a\)',0,0.5,0.01,0.33),p('U',r'Wind speed \(U\) (m/s)',r'風速 \(U\)（m/s）',3,25,0.5,10),p('R',r'Rotor radius \(R\) (m)',r'回転半径 \(R\)（m）',10,120,1,60)]),
L('bem-blade','2. Blade element momentum: designing the blade','2. 翼素運動量理論：ブレードを設計する',
 r"""Cut the rotor into rings. Each ring of blade sees the wind slowed by \(a\) and swirled by \(a^{\prime}\), and the blade section meets the resulting relative wind at the inflow angle \(\varphi\); its lift and drag give a thrust and a torque. Momentum theory gives the same thrust and torque in terms of \(a\) and \(a^{\prime}\), and solving the two descriptions together, ring by ring, is blade element momentum theory.

Try: Compare a ring near the hub with a ring near the tip: the chord, the twist and the inflow angle.

For the best performance every ring should run at \(a\approx1/3\), which fixes the ideal chord and twist: wide and steeply twisted near the hub, where the blade moves slowly, slender and nearly flat at the tip. The blade here was designed this way for \(\lambda=7\).""",
 r"""ローターを輪に切り分けます。各輪のブレードは、\(a\) だけ遅くなり \(a^{\prime}\) だけ旋回した風を受け、ブレード断面はその相対風に流入角 \(\varphi\) で当たります。その揚力と抗力から推力とトルクが生まれます。運動量理論も同じ推力とトルクを \(a\) と \(a^{\prime}\) で与え、この二つの記述を輪ごとに連立して解くのが翼素運動量理論です。

試す：ハブの近くの輪と翼端の近くの輪で、翼弦、ねじり、流入角を比べてください。

最良の性能のためにはどの輪も \(a\approx1/3\) で動くべきで、それが理想的な翼弦とねじりを決めます。ブレードがゆっくり動くハブの近くでは幅広く大きくねじれ、翼端では細くほぼ平らになります。ここでのブレードは \(\lambda=7\) に向けてこのように設計しています。""",
 [('Inflow angle and angle of attack','流入角と迎角',r"\begin{aligned}\tan\varphi&=\frac{1-a}{\lambda_r(1+a')}\\\alpha&=\varphi-\beta\end{aligned}"),
  ('Slowing of the wind','風の減速',r"\frac{a}{1-a}=\frac{\sigma(C_l\cos\varphi+C_d\sin\varphi)}{4F\sin^2\varphi}"),
  ('Swirl of the wind','風の旋回',r"\frac{a'}{1+a'}=\frac{\sigma(C_l\sin\varphi-C_d\cos\varphi)}{4F\sin\varphi\cos\varphi}"),
  ('Ideal blade','理想のブレード',r"\begin{aligned}\varphi_{\rm opt}&=\tfrac23\arctan\frac{1}{\lambda_r}\\\frac{c}{R}&=\frac{8\pi r(1-\cos\varphi_{\rm opt})}{BC_l}\end{aligned}")],
 r'This three-bladed rotor reaches \(C_P=0.453\) at \(\lambda=7\) and its best, 0.456, at \(\lambda\approx7.7\), against Glauert’s ideal 0.579 and the Betz limit 0.593: tip losses, drag and the capped root chord cost about a fifth. A 60 m rotor in a 9 m/s wind at \(\lambda=7\) turns at \(60\times7\times9/(2\pi\times60)=10.0\) rpm and delivers 2.29 MW. At \(\lambda=4\) the root sections see \(33^\circ\) and stall; pitching the blades by \(10^\circ\) at \(\lambda=7\) drops \(C_P\) to 0.10.',
 r'この 3 枚羽根のローターは \(\lambda=7\) で \(C_P=0.453\) に達し、最良は \(\lambda\approx7.7\) で 0.456 です。グラウアートの理想は 0.579、ベッツの限界は 0.593 で、翼端損失、抗力、上限で切った根もとの翼弦によっておよそ 5 分の 1 を失っています。半径 60 m のローターは、風速 9 m/s、\(\lambda=7\) で \(60\times7\times9/(2\pi\times60)=10.0\) rpm で回り、2.29 MW を出します。\(\lambda=4\) では根もとの断面は \(33^\circ\) の迎角を受けて失速します。\(\lambda=7\) でブレードのピッチを \(10^\circ\) 変えると \(C_P\) は 0.10 に下がります。',
 r'The airfoil data are a simple model (thin-airfoil lift with a soft stall at \(12^\circ\) and a parabolic drag polar), not a measured section; the theory assumes independent rings, steady flow and no yaw, and uses Prandtl’s tip loss factor \(F\) and Glauert’s correction for heavily loaded rings. Results are of the right size for a modern rotor but are not those of any particular machine.',
 r'翼型のデータは単純なモデル（\(12^\circ\) でゆるやかに失速する薄翼理論の揚力と、放物線の抗力極曲線）で、測定した断面ではありません。理論は、輪が独立であること、定常な流れ、ヨーのないことを仮定し、プラントルの翼端損失係数 \(F\) と、荷重の大きな輪へのグラウアートの補正を使っています。結果は現代のローターとして妥当な大きさですが、特定の機械のものではありません。',
 'Why is a wind turbine blade twisted?','風車のブレードがねじれているのはなぜですか？',
 r'Each section moves at its own speed \(\Omega r\), so the relative wind arrives at an angle \(\varphi\) that is steep near the hub and shallow near the tip. To keep every section at its best angle of attack, the blade’s angle must follow \(\varphi\), which means a large twist at the root and almost none at the tip.',
 r'各断面は自分の速さ \(\Omega r\) で動くので、相対風はハブの近くでは急な角度、翼端の近くでは浅い角度 \(\varphi\) で当たります。どの断面も最良の迎角に保つには、ブレードの角度が \(\varphi\) に従わなければならず、根もとで大きく、翼端ではほとんどねじれていない形になります。',
 [p('lam',r'Tip-speed ratio \(\lambda\)',r'周速比 \(\lambda\)',1.5,13,0.1,7),p('pitch',r'Blade pitch (°)',r'ブレードのピッチ（°）',-2,25,0.5,0),p('U',r'Wind speed \(U\) (m/s)',r'風速 \(U\)（m/s）',3,25,0.5,9)]),
L('tip-vortex-wake','3. Tip-speed ratio and the helical wake','3. 周速比とらせん状の後流',
 r"""Each blade tip sheds a concentrated vortex, and because the rotor turns while the wind carries the vortex away, the three tip vortices wind into interleaved helices. Their pitch is set by the tip-speed ratio \(\lambda=\Omega R/U\): a fast rotor packs them tightly, which is what lets a few slender blades act on all the air passing through the disc.

Try: Raise the tip-speed ratio λ and watch the helices pack together.

A rotor that turns slowly must instead deliver its power as a large torque, and the reaction sets the wake swirling, energy that is lost. Glauert’s ideal rotor, which accounts for this, approaches the Betz limit only as \(\lambda\) grows. Tip speed itself is capped by noise and erosion near 80 to 90 m/s, so large rotors turn slowly.""",
 r"""各ブレードの翼端は集中した渦を放ちます。ローターが回る間に風がその渦を運び去るので、三本の翼端渦は互いに入れ子になったらせんに巻きます。そのピッチは周速比 \(\lambda=\Omega R/U\) で決まります。速いローターはらせんを密に詰め、そのおかげで数本の細いブレードが円盤を通るすべての空気にはたらきかけられます。

試す：周速比 λ を上げて、らせんが密に詰まる様子を見てください。

ゆっくり回るローターはパワーを大きなトルクとして出さなければならず、その反作用で後流が旋回し、そのエネルギーは失われます。これを考慮したグラウアートの理想ローターは、\(\lambda\) が大きくなってはじめてベッツの限界に近づきます。翼端の速さそのものは騒音と浸食のため 80 から 90 m/s 程度に抑えられるので、大きなローターはゆっくり回ります。""",
 [('Tip-speed ratio','周速比',r"\lambda=\frac{\Omega R}{U}"),
  ('Spacing of the helices','らせんの間隔',r"\Delta x_{\rm helix}=\frac{2\pi(1-a)R}{B\lambda}"),
  ("Glauert's best power",'グラウアートの最大パワー',r"C_{P,\max}(\lambda)=\frac{8}{\lambda^2}\int_0^{\lambda}a'(1-a)\lambda_r^3\,d\lambda_r"),
  ('Best induction at each radius','各半径での最良の誘導',r"\begin{aligned}a'&=\frac{1-3a}{4a-1}\\\lambda_r^2&=\frac{(1-a)(4a-1)^2}{1-3a}\end{aligned}"),
  ('Rotor speed','ローターの回転数',r"n=\frac{60\lambda U}{2\pi R}\ \mathrm{rpm}")],
 r'At \(\lambda=7\) with \(a=1/3\), successive tip vortices from the three blades are \(2\pi\times\tfrac23/21=0.199\,R\) apart along the wake. Glauert’s ideal power coefficient is 0.579 at \(\lambda=7\), 0.512 at \(\lambda=2\) and only 0.416 at \(\lambda=1\). A 60 m rotor at \(\lambda=7\) in a 10 m/s wind turns at 11.1 rpm with a tip speed of 70 m/s; a 120 m rotor at the same tip speed turns at 5.6 rpm.',
 r'\(\lambda=7\)、\(a=1/3\) では、三枚のブレードから順に出る翼端渦の間隔は後流に沿って \(2\pi\times\tfrac23/21=0.199\,R\) です。グラウアートの理想のパワー係数は、\(\lambda=7\) で 0.579、\(\lambda=2\) で 0.512、\(\lambda=1\) ではわずか 0.416 です。半径 60 m のローターは、\(\lambda=7\)、風速 10 m/s で 11.1 rpm で回り、翼端の速さは 70 m/s です。同じ翼端の速さの半径 120 m のローターは 5.6 rpm で回ります。',
 r'The wake is drawn as rigid helices convected at \(U(1-a)\) with a modest expansion; real tip vortices also roll up, wander and break down a few diameters downstream. The ideal curve assumes infinitely many blades and no drag.',
 r'後流は、\(U(1-a)\) で運ばれ少し広がる剛体のらせんとして描いています。実際の翼端渦は巻き上がり、ふらつき、数直径下流で崩れます。理想の曲線は、無数のブレードと抗力のないことを仮定しています。',
 'Why does a slowly turning rotor lose efficiency?','ゆっくり回るローターの効率が下がるのはなぜですか？',
 r'Power is torque times angular speed, so at low \(\Omega\) the rotor must exert a large torque on the air. The equal and opposite torque sets the wake rotating, and that swirl carries away kinetic energy that the rotor could otherwise have extracted.',
 r'パワーはトルクと角速度の積なので、\(\Omega\) が小さいとローターは空気に大きなトルクを及ぼさなければなりません。その反作用のトルクが後流を回転させ、その旋回が、本来ならローターが取り出せたはずの運動エネルギーを運び去ります。',
 [p('lam',r'Tip-speed ratio \(\lambda\)',r'周速比 \(\lambda\)',0.5,12,0.1,7),p('U',r'Wind speed \(U\) (m/s)',r'風速 \(U\)（m/s）',4,15,0.5,10),p('R',r'Rotor radius \(R\) (m)',r'回転半径 \(R\)（m）',5,130,1,60)])])
