# Addition by hand: hydroelectric power (exec'd by build.py). Lab 1 is 3D.
add_expansion('hydro-turbines','Hydroelectric power: dams, penstocks and turbines','水力発電：ダム、水圧管路、水車',r'A hydroelectric plant turns the weight of water held behind a dam into electricity: the water falls through a steel penstock, leaves a nozzle or a ring of guide vanes as a fast stream, and gives up its momentum to a turbine runner whose shape, a Pelton wheel, a Francis runner or a Kaplan propeller, is fixed by one number, the specific speed.',r'水力発電所は、ダムにせき止められた水の重さを電気に変えます。水は鋼の水圧管路を落ち、ノズルや案内羽根の輪から速い流れとなって出て、水車のランナーに運動量を渡します。そのランナーの形、つまりペルトン水車か、フランシス水車か、カプランのプロペラかは、比速度というただ 1 つの数で決まります。','engineering',r'Bernoulli’s equation, momentum and force, hydrostatic pressure, the speed of sound in a fluid',r'ベルヌーイの式、運動量と力、静水圧、流体中の音速','U.S. Department of Energy · Types of Hydropower Turbines (Water Power Technologies Office)','https://www.energy.gov/eere/water/types-hydropower-turbines',[
L('hydro-pelton','1. The Pelton wheel: a jet and split buckets','1. ペルトン水車：ジェットと二重バケット',
 r"""Where the head is hundreds of meters, the simplest machine is the best. All of the pressure is turned into speed in a nozzle, \(V_1=C_v\sqrt{2gH}\), and the free jet strikes a ring of buckets in the open air. Each bucket is two cups side by side: a sharp central ridge splits the jet, and each cup turns its half through about \(165^\circ\), almost straight back.

Try: Drag the spear and the runner speed, and watch the water leaving the buckets.

Seen from the moving bucket the water arrives at \(V_1-u\) and leaves at nearly the same speed in the opposite direction, so the momentum it hands over per second is \(\rho Q(V_1-u)(1+k\cos\beta_2)\), and the power is that force times \(u\). Too slow, and the water is flung back still carrying energy; too fast, and the buckets run away from the jet. In between, at \(u=V_1/2\), the water leaves the bucket with almost no speed at all, and nearly all its kinetic energy has gone into the shaft. The power is set by the spear valve, a needle that slides in the nozzle to change the jet’s diameter without changing its speed.""",
 r"""落差が数百 m に及ぶ所では、最も単純な機械が最良です。ノズルで圧力のすべてを速さ \(V_1=C_v\sqrt{2gH}\) に変え、自由なジェットを、大気中で回るバケットの輪に当てます。各バケットは 2 つのカップを並べたもので、中央の鋭い稜がジェットを分け、それぞれのカップが半分の流れを約 \(165^\circ\)、ほぼ真後ろへ向け直します。

試す：ニードル弁とランナーの速さを動かして、バケットから出ていく水を見てください。

動くバケットから見ると、水は \(V_1-u\) で入ってきて、ほぼ同じ速さで逆向きに出ていくので、毎秒渡す運動量は \(\rho Q(V_1-u)(1+k\cos\beta_2)\) で、出力はこの力に \(u\) を掛けたものです。遅すぎると、水はエネルギーを残したまま投げ返されます。速すぎると、バケットはジェットから逃げてしまいます。その間の \(u=V_1/2\) で、水はほとんど速さをもたずにバケットを離れ、運動エネルギーのほぼすべてが軸に渡ります。出力はニードル弁で決まります。ノズルの中を滑る針が、ジェットの速さを変えずに直径を変えるのです。""",
 [('Jet speed','ジェットの速さ',r"V_1=C_v\sqrt{2gH}"),
  ('Flow','流量',r"Q=\tfrac{\pi}{4}d_j^2V_1"),
  ('Force on the buckets','バケットにかかる力',r"F=\rho Q(V_1-u)(1+k\cos\beta_2)"),
  ('Power','出力',r"P=Fu"),
  ('Efficiency','効率',r"\begin{aligned}\eta_h&=\frac{P}{\rho gQH}\\&=2C_v^2\,\phi(1-\phi)(1+k\cos\beta_2)\\\phi&=\frac{u}{V_1}\end{aligned}")],
 r'Under a net head of 400 m with \(C_v=0.98\), the jet leaves at \(0.98\sqrt{2\times9.81\times400}=86.8\) m/s. With the spear 70% open the jet is 138 mm across and carries 1.300 \(\mathrm{m^3/s}\). At \(\phi=0.47\) the buckets move at 40.8 m/s, which on a 1.30 m pitch circle is 599 rpm, close to the 600 rpm of a ten-pole-pair generator on a 50 Hz grid. The force on the buckets is \(1000\times1.300\times46.0\times(1+0.9\cos15^\circ)=111.8\) kN, the power 4.56 MW, the torque 72.7 kN m and the efficiency 0.894. The water leaves at 0.8 m/s forward and 10.7 m/s sideways.',
 r'有効落差 400 m、\(C_v=0.98\) のとき、ジェットは \(0.98\sqrt{2\times9.81\times400}=86.8\) m/s で出ます。ニードル弁が 70% 開いていると、ジェットの直径は 138 mm、流量は 1.300 \(\mathrm{m^3/s}\) です。\(\phi=0.47\) ではバケットは 40.8 m/s で動き、直径 1.30 m のピッチ円ではこれは 599 rpm で、50 Hz の系統につながる 10 極対の発電機の 600 rpm に近くなります。バケットにかかる力は \(1000\times1.300\times46.0\times(1+0.9\cos15^\circ)=111.8\) kN、出力は 4.56 MW、トルクは 72.7 kN m、効率は 0.894 です。水は前向きに 0.8 m/s、横向きに 10.7 m/s で出ていきます。',
 r'The model keeps a fixed fraction \(k=0.9\) of the relative speed through the bucket and a fixed outlet angle \(\beta_2=15^\circ\); real losses also come from windage, the jet striking buckets at an angle as they enter and leave, and the bearings. The spear’s flow area uses the conical-gap formula for a needle of half-angle \(25^\circ\) in a 200 mm mouth. Proportions follow a medium-size single-jet machine, not a particular plant.',
 r'このモデルでは、バケットを通る相対速度の一定の割合 \(k=0.9\) が残り、出口の角度は \(\beta_2=15^\circ\) で一定としています。実際の損失には、風損、バケットが出入りするときにジェットが斜めに当たること、軸受けによるものもあります。ニードル弁の流路面積は、直径 200 mm の口に半頂角 \(25^\circ\) の針が入るときの円錐状の隙間の式で求めています。比率は中規模の単ノズル機のもので、特定の発電所のものではありません。',
 'Why does a Pelton wheel give the most power when its buckets move at half the jet speed?','ペルトン水車の出力が、バケットがジェットの半分の速さで動くときに最大になるのはなぜですか？',
 r'Power is force times bucket speed, and the force is proportional to the jet’s speed relative to the bucket, so \(P\propto u(V_1-u)\), which peaks at \(u=V_1/2\). There the water, turned back at \(V_1/2\) relative to a bucket moving forward at \(V_1/2\), leaves with almost no speed.',
 r'出力は力とバケットの速さの積で、力はバケットに対するジェットの速さに比例するので、\(P\propto u(V_1-u)\) となり、\(u=V_1/2\) で最大になります。そのとき水は、前へ \(V_1/2\) で動くバケットに対して \(V_1/2\) で後ろへ向け直されるので、ほとんど速さをもたずに出ていきます。',
 [p('H',r'Net head \(H\) (m)',r'有効落差 \(H\)（m）',50,1000,10,400),p('phi',r'Speed ratio \(\phi=u/V_1\)',r'速度比 \(\phi=u/V_1\)',0.05,0.95,0.01,0.47),p('s','Spear valve opening','ニードル弁の開度',0.1,1,0.01,0.7)]),
L('hydro-runner-choice','2. Choosing the runner: specific speed','2. ランナーを選ぶ：比速度',
 r"""A site is described by its head \(H\) and its flow \(Q\), and the generator must turn at a synchronous speed, \(n=3000/p\) rpm on a 50 Hz grid with \(p\) pole pairs. These three numbers combine into the specific speed \(N_s=n\sqrt{P}/H^{5/4}\) (P in kW), the speed at which a geometrically similar machine would turn if scaled to give 1 kW under 1 m of head.

Try: Find the straight lines of constant specific speed in the chart, and see which runner covers each range of head.

Because it is the same for every member of a family of similar machines, it says which shape of runner can do the job. Below about 35 a Pelton wheel with one jet; up to about 70, a Pelton with several jets; from there to about 350 a Francis runner, in which water enters from a spiral casing through wicket gates and turns through the runner from radial to axial; above that, a Kaplan runner, a propeller with adjustable blades for low heads and huge flows.

Each family also has a range of heads it can stand, set by cavitation and by the strength of the runner. On logarithmic axes the lines of constant specific speed are straight, and the familiar chart of turbine types appears.""",
 r"""地点は落差 \(H\) と流量 \(Q\) で表され、発電機は同期速度で回らなければなりません。50 Hz の系統で極対数が \(p\) なら \(n=3000/p\) rpm です。この 3 つの数をまとめたものが比速度 \(N_s=n\sqrt{P}/H^{5/4}\)（P は kW）で、幾何学的に相似な機械を、落差 1 m で 1 kW を出すように縮尺したときの回転数です。

試す：図の中で比速度が一定の直線を探し、落差の範囲ごとにどのランナーが使われるかを確かめてください。

相似な機械の系統のどれについても同じ値になるので、どの形のランナーがその仕事をこなせるかを教えてくれます。およそ 35 未満なら単ノズルのペルトン水車、70 程度までなら多ノズルのペルトン、そこから 350 程度まではフランシス水車です。フランシス水車では、水は渦巻きケーシングから案内羽根を通って入り、ランナーの中で半径方向から軸方向へ向きを変えます。それより上はカプラン水車で、低落差で非常に大きな流量のための、翼の角度を変えられるプロペラです。

それぞれの系統には、キャビテーションとランナーの強度で決まる、耐えられる落差の範囲もあります。対数目盛りでは比速度が一定の線は直線になり、おなじみの水車の種類の図が現れます。""",
 [('Power','出力',r"P=\eta\rho gQH"),
  ('Synchronous speed','同期速度',r"n=\frac{60f}{p}"),
  ('Specific speed','比速度',r"N_s=\frac{n\sqrt{P_{\rm kW}}}{H^{5/4}}"),
  ('Dimensionless form','無次元の形',r"\Omega_s=\frac{\omega\sqrt{P/\rho}}{(gH)^{5/4}}"),
  ('Runner diameter','ランナーの直径',r"D=\frac{60K_u\sqrt{2gH}}{\pi n}")],
 r'A site with 100 m of head and 50 \(\mathrm{m^3/s}\) gives \(0.9\times1000\times9.81\times50\times100=44.1\) MW. With 14 pole pairs the generator turns at \(3000/14=214.3\) rpm, so \(N_s=214.3\sqrt{44\,145}/100^{5/4}=142\) (\(\Omega_s=0.86\)): a Francis runner. Its peripheral-speed coefficient \(K_u=0.31+0.0025N_s=0.664\) gives a diameter of \(60\times0.664\times44.3/(\pi\times214.3)=2.62\) m. Under 400 m with 3 \(\mathrm{m^3/s}\) and 600 rpm the same rule gives \(N_s=34.5\): a single-jet Pelton wheel 1.30 m across.',
 r'落差 100 m、流量 50 \(\mathrm{m^3/s}\) の地点では、\(0.9\times1000\times9.81\times50\times100=44.1\) MW になります。極対数 14 なら発電機は \(3000/14=214.3\) rpm で回るので、\(N_s=214.3\sqrt{44\,145}/100^{5/4}=142\)（\(\Omega_s=0.86\)）で、フランシス水車です。周速係数 \(K_u=0.31+0.0025N_s=0.664\) から、直径は \(60\times0.664\times44.3/(\pi\times214.3)=2.62\) m になります。落差 400 m、流量 3 \(\mathrm{m^3/s}\)、600 rpm では、同じ規則で \(N_s=34.5\) となり、直径 1.30 m の単ノズルのペルトン水車です。',
 r'The boundaries between types are not sharp; manufacturers’ ranges overlap, and the limits used here (35, 70, 350 and 1000, with head limits of 50 m for Pelton, 700 m for Francis and 70 m for Kaplan) are typical values. The efficiency is taken as 0.9 throughout. The diameter correlations are statistical fits to built machines (de Siervo and de Leva for Francis, de Siervo and Lugaresi for Kaplan). The runner pictures are schematic.',
 r'種類の境目ははっきりしたものではなく、メーカーごとの範囲は重なっています。ここで使った境界（35、70、350、1000、そして落差の限界としてペルトンは 50 m 以上、フランシスは 700 m 以下、カプランは 70 m 以下）は典型的な値です。効率はどこでも 0.9 としています。直径の相関式は、実際に造られた機械への統計的な当てはめです（フランシスはデ・シエルボとデ・レバ、カプランはデ・シエルボとルガレージ）。ランナーの絵は模式図です。',
 'Why can the same river not be served by a Pelton wheel just by spinning the generator slowly enough?','同じ川に、発電機をゆっくり回すだけでペルトン水車を使えないのはなぜですか？',
 r'At low head and high flow a Pelton wheel would need a jet so thick, and a wheel so large and slow, that one machine becomes absurd: the jet area grows as \(Q/\sqrt{H}\). Lowering \(n\) does lower \(N_s\), but the runner diameter \(D\propto\sqrt{H}/n\) grows in proportion, and the generator needs ever more poles.',
 r'低落差で大流量なら、ペルトン水車にはあまりに太いジェットと、あまりに大きくて遅い車輪が必要になり、1 台の機械としては不合理になります。ジェットの断面積は \(Q/\sqrt{H}\) に比例して増えます。\(n\) を下げれば確かに \(N_s\) は下がりますが、ランナーの直径 \(D\propto\sqrt{H}/n\) もそれに比例して大きくなり、発電機にはさらに多くの極が必要になります。',
 [p('H',r'Head \(H\) (m)',r'落差 \(H\)（m）',2,1800,1,100),p('Q',r'Flow \(Q\) (\(\mathrm{m^3/s}\))',r'流量 \(Q\)（\(\mathrm{m^3/s}\)）',0.1,1000,0.1,50),p('p','Generator pole pairs','発電機の極対数',1,60,1,14)]),
L('hydro-dam-hammer','3. The dam and the penstock: thrust and water hammer','3. ダムと水圧管路：推力と水撃',
 r"""Two forces govern the civil works. The first is static: water pressure rises linearly with depth, \(p=\rho gz\), so the load on a dam face is a triangle, its resultant per meter of length is \(\rho gh^2/2\), and it acts a third of the way up. Double the depth and the thrust quadruples while its overturning moment grows eightfold; a gravity dam resists by its own weight, which is why its section is a broad triangle.

Try: Drag the water level and change the flow and the closing time.

The second force is dynamic. The penstock holds a long column of moving water, and if the valve at its foot shuts, the water cannot stop everywhere at once: a pressure wave runs back up the pipe at the speed of sound in water made softer by the stretch of the steel wall, \(a=\sqrt{(K/\rho)/(1+KD/Ee)}\). Stopping a velocity \(v_0\) at the wave front raises the head by \(av_0/g\), the Joukowsky rise, hundreds of meters for a few meters per second. The wave reflects at the reservoir as a pressure drop and returns after \(2L/a\); a valve that closes more slowly than that lets the returning reflections cancel most of the rise.""",
 r"""土木構造を支配する力は 2 つあります。1 つ目は静的な力です。水圧は深さに比例して \(p=\rho gz\) で増えるので、ダムの面にかかる荷重は三角形になり、長さ 1 m あたりの合力は \(\rho gh^2/2\) で、高さの 3 分の 1 の所に作用します。水深を 2 倍にすると、推力は 4 倍、転倒モーメントは 8 倍になります。重力式ダムは自重で抵抗するので、断面が幅の広い三角形になっています。

試す：水位をドラッグし、流量と閉じる時間を変えてください。

2 つ目は動的な力です。水圧管路には動いている長い水柱が入っていて、下端の弁が閉じても、水はどこでも一度に止まることはできません。圧力波が管を上っていきます。その速さは、鋼の管壁が伸びるために柔らかくなった水の中の音速 \(a=\sqrt{(K/\rho)/(1+KD/Ee)}\) です。波面で速さ \(v_0\) を止めると、水頭はジュコーフスキーの上昇 \(av_0/g\) だけ上がり、毎秒数 m の流れで数百 m になります。波は貯水池で圧力の低下として反射し、\(2L/a\) 後に戻ってきます。それよりゆっくり閉じる弁なら、戻ってくる反射波が上昇の大部分を打ち消します。""",
 [('Thrust on the dam','ダムにかかる推力',r"F=\tfrac12\rho gh^2\ \text{at}\ \tfrac h3"),
  ('Speed of the pressure wave','圧力波の速さ',r"a=\sqrt{\frac{K/\rho}{1+KD/(Ee)}}"),
  ('Fast closure','急な閉鎖',r"\Delta H=\frac{a\,v_0}{g}\ \ (t_c<2L/a)"),
  ('Slow closure','ゆっくりした閉鎖',r"\Delta H\approx\frac{2Lv_0}{g\,t_c}\ \ (t_c\gg2L/a)"),
  ('Stress in the pipe wall','管壁の応力',r"\sigma=\frac{pD}{2e}")],
 r'At 100 m depth the thrust is \(\tfrac12\times1000\times9.81\times100^2=49.1\) MN per meter of dam, acting 33.3 m above the base, an overturning moment of 1635 MN m per meter. The steel penstock is 500 m long, 3 m across, with 30 mm walls, so \(a=\sqrt{2.2\times10^6/(1+2.2\times3/(200\times0.03))}=1024\) m/s and \(2L/a=0.98\) s. With water at 4 m/s, the Joukowsky rise is \(1024\times4/9.81=417\) m. Closing in 0.5 s brings the head at the valve to 517 m, a pressure of 5.07 MPa and a hoop stress of \(5.07\times3/(2\times0.03)=254\) MPa in the wall. The reflected wave then pulls the head down to the vapor pressure, the column separates from the valve, and when the cavity collapses about 5.0 s after the start the head spikes to 621 m. Closing in 5 s keeps the rise to 52 m and the water never cavitates.',
 r'水深 100 m では、推力はダム 1 m あたり \(\tfrac12\times1000\times9.81\times100^2=49.1\) MN で、底から 33.3 m の高さに作用し、転倒モーメントは 1 m あたり 1635 MN m です。鋼の水圧管路は長さ 500 m、直径 3 m、管厚 30 mm なので、\(a=\sqrt{2.2\times10^6/(1+2.2\times3/(200\times0.03))}=1024\) m/s、\(2L/a=0.98\) s です。流速が 4 m/s のとき、ジュコーフスキーの上昇は \(1024\times4/9.81=417\) m です。0.5 s で閉じると弁での水頭は 517 m になり、圧力は 5.07 MPa、管壁の円周応力は \(5.07\times3/(2\times0.03)=254\) MPa です。続いて反射波が水頭を蒸気圧まで引き下げ、水柱が弁から離れます。開始から約 5.0 s 後に空洞がつぶれると、水頭は 621 m まで跳ね上がります。5 s かけて閉じれば、上昇は 52 m に収まり、水がキャビテーションを起こすこともありません。',
 r'The simulation solves the frictional water-hammer equations by the method of characteristics on 20 reaches, with a reservoir at constant level upstream and a valve whose opening falls linearly in time, discharging as an orifice. Where the head would fall below the vapor pressure (taken as 10.1 m below atmospheric) a discrete vapor cavity forms at that node; the size of the spikes when cavities collapse depends on the grid and is indicative only. The static head at the valve is taken equal to the water depth; uplift under the dam, silt and earthquake loads are left out. The approximation \(2Lv_0/gt_c\) is an upper estimate for slow closure.',
 r'シミュレーションでは、摩擦のある水撃の方程式を、20 区間に分けた特性曲線法で解いています。上流は水位一定の貯水池、下流は開度が時間に比例して減り、オリフィスとして流す弁です。水頭が蒸気圧（大気圧より 10.1 m 低いとします）を下回りそうな節点には、離散的な蒸気空洞ができるとしています。空洞がつぶれるときのスパイクの大きさは格子に依存するので、目安にとどまります。弁での静水頭は水深に等しいとしています。ダムの下の揚圧力、堆砂、地震の荷重は省いています。近似 \(2Lv_0/gt_c\) は、ゆっくり閉じる場合の上限の見積もりです。',
 'Why does closing a valve in 0.5 s produce the same pressure rise as closing it instantly, in a 500 m penstock?','長さ 500 m の水圧管路で、弁を 0.5 s で閉じても瞬時に閉じても、同じ圧力上昇になるのはなぜですか？',
 r'The first reflection from the reservoir takes \(2L/a\approx1\) s to come back. Any closure shorter than that is over before the relieving wave arrives, so the water next to the valve is stopped against the full column behind it, and the rise is \(av_0/g\) either way.',
 r'貯水池からの最初の反射波が戻るには \(2L/a\approx1\) s かかります。それより短い閉鎖は、圧力を和らげる波が届く前に終わってしまうので、弁の隣の水は後ろの水柱全体に押されたまま止められ、どちらでも上昇は \(av_0/g\) になります。',
 [p('h',r'Water depth \(h\) (m)',r'水深 \(h\)（m）',10,150,1,100),p('v0',r'Flow speed in the penstock \(v_0\) (m/s)',r'水圧管路の流速 \(v_0\)（m/s）',1,8,0.1,4),p('tc',r'Valve closing time \(t_c\) (s)',r'弁を閉じる時間 \(t_c\)（s）',0.1,10,0.1,0.5)])])
