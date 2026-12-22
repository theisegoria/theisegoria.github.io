
# Addition by hand: fields in matter, dielectrics, magnets and boundary conditions (exec'd by build.py). Labs 1 and 3 are 3D.
add_expansion('fields-in-matter','Fields in matter: dielectrics, magnets and boundary conditions','物質中の場：誘電体・磁性体・境界条件',r"""Matter answers an applied field by polarizing, and the field we measure is the sum of the field we applied and the field of that response. In an insulator the electrons cannot leave their atoms, but each atom or molecule stretches into a small dipole, and a dielectric full of them carries a polarization \(\mathbf P\), dipole moment per unit volume.

Where \(\mathbf P\) ends, at a surface, it leaves a bound charge \(\sigma_b=\mathbf P\cdot\hat{\mathbf n}\), and that charge opposes the field that made it. The bookkeeping is done by the displacement \(\mathbf D=\varepsilon_0\mathbf E+\mathbf P\), whose sources are the free charges alone, \(\nabla\cdot\mathbf D=\rho_f\); in a linear material \(\mathbf D=\varepsilon_r\varepsilon_0\mathbf E\), so a slab of dielectric between capacitor plates lowers the field and raises the capacitance by up to \(\varepsilon_r\).

At a boundary with no free charge, Gauss's law on a thin pillbox and the circulation of \(\mathbf E\) around a thin loop give two rules: the normal part of \(\mathbf D\) and the tangential part of \(\mathbf E\) are continuous, and field lines therefore bend by the law \(\tan\theta_2/\tan\theta_1=\varepsilon_2/\varepsilon_1\).

Magnetic materials respond in the same way with a magnetization \(\mathbf M\) and \(\mathbf B=\mu_0(\mathbf H+\mathbf M)\), but a ferromagnet is not linear: its domains remember their history, and the curve of \(B\) against \(H\) is a loop whose remanence makes permanent magnets and whose area is the heat lost in every transformer core.

These experiments put a slab into a real capacitor and count the bound charge that stops some field lines, bend lines of \(\mathbf D\) at a plane and around a dielectric rod, and drive a wound steel ring round its hysteresis loop.""",r"""物質は、加えられた場に対して分極することで応え、私たちが測る場は、加えた場とその応答がつくる場の和になります。絶縁体では電子は原子から離れられませんが、原子や分子の一つ一つが引き伸ばされて小さな双極子になり、それで満たされた誘電体は分極 \(\mathbf P\)、すなわち単位体積あたりの双極子モーメントをもちます。

\(\mathbf P\) が途切れる表面には分極電荷 \(\sigma_b=\mathbf P\cdot\hat{\mathbf n}\) が残り、その電荷はもとの場を打ち消す向きにはたらきます。この勘定をまとめるのが電束密度 \(\mathbf D=\varepsilon_0\mathbf E+\mathbf P\) で、その源は自由電荷だけ、\(\nabla\cdot\mathbf D=\rho_f\) です。線形な物質では \(\mathbf D=\varepsilon_r\varepsilon_0\mathbf E\) なので、コンデンサーの極板の間に誘電体を入れると場は弱まり、静電容量は最大で \(\varepsilon_r\) 倍になります。

自由電荷のない境界では、薄い円筒に対するガウスの法則と、細いループに沿った \(\mathbf E\) の周回積分から二つの規則が出てきます。\(\mathbf D\) の法線成分と \(\mathbf E\) の接線成分は連続で、そのため力線は \(\tan\theta_2/\tan\theta_1=\varepsilon_2/\varepsilon_1\) という法則で曲がります。

磁性体も同じように磁化 \(\mathbf M\) で応え、\(\mathbf B=\mu_0(\mathbf H+\mathbf M)\) となりますが、強磁性体は線形ではありません。磁区が履歴を覚えているので、\(B\) と \(H\) の曲線はループになり、その残留磁化が永久磁石をつくり、その面積があらゆる変圧器の鉄心で失われる熱になります。

ここでの実験では、本物のコンデンサーに誘電体を差し込んで力線の一部を止める分極電荷を数え、平面と誘電体の棒のまわりで \(\mathbf D\) の線が曲がる様子を見て、銅線を巻いた鋼の環をヒステリシスループに沿って動かします。""",'physics','Electrostatics (Gauss law, potential, capacitors), electromagnetism (magnetic fields of currents), vector calculus (flux and circulation)','静電気学（ガウスの法則、電位、コンデンサー）、電磁気学（電流がつくる磁場）、ベクトル解析（流束と周回積分）','MIT OpenCourseWare · 6.641 Electromagnetic Fields, Forces, and Motion (Spring 2009)','https://ocw.mit.edu/courses/6-641-electromagnetic-fields-forces-and-motion-spring-2009/',[
L('fim-slab','1. A dielectric slab in a capacitor','1. コンデンサーの中の誘電体',
 r"""Two aluminum plates, 10 cm square and 1 cm apart, hold a dielectric slab that you can slide in by its gold handle. Under the slab the gap is a layer of air in series with a layer of dielectric; beside it the gap is all air; and the two parts sit in parallel, so \(C=\varepsilon_0A\bigl[f/d_{\rm eff}+(1-f)/d\bigr]\) with \(d_{\rm eff}=(d-t)+t/\varepsilon_r\).

Try: Slide the slab in by its gold handle and count the field lines that leave the top plate but stop on the slab.

The physics is in the charges. The free charge on the plates sets \(D\), which is the same in the air and in the slab, because no free charge sits on the slab's surface.

Inside the slab the molecules polarize, the polarization \(P=\varepsilon_0(\varepsilon_r-1)E\) ends at the two faces, and the bound charge \(\sigma_b=P=\sigma_f(1-1/\varepsilon_r)\) there cancels most of the field: the figure draws field lines with density proportional to \(E\), and you can count the lines that leave the top plate but stop on the slab. The profile on the right shows \(D\) flat, \(E\) dropping by \(\varepsilon_r\) in the slab, and \(P\) filling the gap between them.

The slab is pulled in either way. With the charge fixed the stored energy \(Q^2/2C\) falls as \(C\) rises, and the force is \(-dU/dx\). With the battery connected the energy \(CV^2/2\) rises instead, because the battery pushes in charge \(V\,dC\) and does work \(V^2dC\), twice what the field gains; the force is the same expression, \((V^2/2)\,dC/dx\), now equal to \(+dU/dx\).""",
 r"""10 cm 四方、間隔 1 cm の 2 枚のアルミニウム板の間に、金色のハンドルで差し込める誘電体の板があります。誘電体の下では、すき間は空気の層と誘電体の層の直列になり、その横ではすき間は空気だけです。この二つの部分は並列なので、\(d_{\rm eff}=(d-t)+t/\varepsilon_r\) として \(C=\varepsilon_0A\bigl[f/d_{\rm eff}+(1-f)/d\bigr]\) となります。

試す：金色のハンドルで誘電体を差し込み、上の極板を出て誘電体の上で止まる力線を数えてください。

物理は電荷の中にあります。極板の自由電荷が \(D\) を決め、誘電体の表面には自由電荷がないので、\(D\) は空気の中でも誘電体の中でも同じです。

誘電体の中では分子が分極し、分極 \(P=\varepsilon_0(\varepsilon_r-1)E\) は二つの面で途切れ、そこにできる分極電荷 \(\sigma_b=P=\sigma_f(1-1/\varepsilon_r)\) が場の大部分を打ち消します。図では力線を \(E\) に比例する密度で描いているので、上の極板を出て誘電体の上で止まる力線を数えることができます。右の分布図では、\(D\) は平らで、\(E\) は誘電体の中で \(\varepsilon_r\) 分の 1 に下がり、\(P\) がその差を埋めています。

誘電体はどちらの場合も引き込まれます。電荷が一定なら、蓄えられたエネルギー \(Q^2/2C\) は \(C\) が増えると減り、力は \(-dU/dx\) です。電池をつないだままなら、逆にエネルギー \(CV^2/2\) は増えます。電池が電荷 \(V\,dC\) を送り込んで仕事 \(V^2dC\) をし、それは場が得るエネルギーの 2 倍だからです。力は同じ式 \((V^2/2)\,dC/dx\) で、こんどは \(+dU/dx\) に等しくなります。""",
 [('Capacitance','静電容量',r"\begin{aligned}C&=\varepsilon_0A\Bigl[\frac{f}{d_{\rm eff}}+\frac{1-f}{d}\Bigr]\\d_{\rm eff}&=d-t+\frac{t}{\varepsilon_r}\end{aligned}"),
  ('Free and bound charge','自由電荷と分極電荷',r"\begin{aligned}\nabla\cdot\mathbf D&=\rho_f\\\mathbf D&=\varepsilon_0\mathbf E+\mathbf P\\\sigma_b&=\mathbf P\cdot\hat{\mathbf n}\end{aligned}"),
  ('Pull on the slab','誘電体を引き込む力',r"F=\frac{V^2}{2}\frac{dC}{dx}")],
 r'Take \(\varepsilon_r=4\), \(t=0.7d\), the slab all the way in and 100 V across the plates. Then \(d_{\rm eff}=0.3+0.7/4=0.475\) cm and \(C=\varepsilon_0A/d_{\rm eff}=18.64\) pF, against \(8.854\) pF empty. The free charge density is \(\sigma_f=\varepsilon_0V/d_{\rm eff}=186.4\ \mathrm{nC/m^2}\), so \(E=21.05\) kV/m in the air and \(5.26\) kV/m in the slab; the line integral \(21.05\times0.3+5.26\times0.7=100\) V checks. The bound charge is \(186.4\times\tfrac34=139.8\ \mathrm{nC/m^2}\). Halfway in, the pull is \(\tfrac12V^2\varepsilon_0W(1/d_{\rm eff}-1/d)=0.489\ \mu\)N.',
 r'\(\varepsilon_r=4\)、\(t=0.7d\) で、誘電体を奥まで入れ、極板間に 100 V をかけます。すると \(d_{\rm eff}=0.3+0.7/4=0.475\) cm、\(C=\varepsilon_0A/d_{\rm eff}=18.64\) pF で、空のときは \(8.854\) pF です。自由電荷の面密度は \(\sigma_f=\varepsilon_0V/d_{\rm eff}=186.4\ \mathrm{nC/m^2}\) なので、空気中で \(E=21.05\) kV/m、誘電体中で \(5.26\) kV/m です。線積分 \(21.05\times0.3+5.26\times0.7=100\) V で確かめられます。分極電荷は \(186.4\times\tfrac34=139.8\ \mathrm{nC/m^2}\) です。半分まで入れたとき、引き込む力は \(\tfrac12V^2\varepsilon_0W(1/d_{\rm eff}-1/d)=0.489\ \mu\)N です。',
 r'The plates are treated as infinite: the fringing field at their edges and at the end of the slab is left out, so the capacitance is the parallel-plate value and the force comes from energy alone, which is exact even though the fringing field is what actually pulls on the slab. The dielectric is linear and isotropic; ferroelectrics such as barium titanate are neither. The gap is drawn four times its true height.',
 r'極板は無限に広いものとして扱い、極板の縁と誘電体の端の周辺の場は省いています。そのため静電容量は平行板の値で、力はエネルギーだけから求めています。実際に誘電体を引くのはその周辺の場ですが、この求め方は厳密に正しい答えを与えます。誘電体は線形で等方的とします。チタン酸バリウムのような強誘電体はそのどちらでもありません。すき間は実際の 4 倍の高さで描いています。',
 'Why is D the same in the air and in the slab, while E is not?','空気中と誘電体中で E は違うのに、D が同じなのはなぜですか？',
 r'Gauss for \(\mathbf D\) counts free charge only, and a thin pillbox across the slab surface encloses none, so the normal component of \(D\) does not change there. \(E\) also feels the bound charge on that surface, which lowers it by the factor \(\varepsilon_r\) inside.',
 r'\(\mathbf D\) に対するガウスの法則は自由電荷しか数えず、誘電体の表面をまたぐ薄い円筒は自由電荷を含みません。そのため \(D\) の法線成分はそこで変わりません。\(E\) はその面の分極電荷も感じるので、内部では \(\varepsilon_r\) 分の 1 になります。',
 [c('mode','Circuit','回路',0,1,1,0,[['Battery connected, fixed V','電池につないだまま（V 一定）'],['Isolated, fixed Q','切り離す（Q 一定）']]),p('ins','Fraction of the slab inside','差し込んだ割合',0,1,0.01,0.55),p('er',r'Relative permittivity \(\varepsilon_r\)',r'比誘電率 \(\varepsilon_r\)',1,12,0.1,4),p('t',r'Slab thickness \(t/d\)',r'誘電体の厚さ \(t/d\)',0.1,1,0.05,0.7)]),
L('fim-refraction','2. Field lines at a boundary','2. 境界での力線の屈折',
 r"""Put a thin pillbox across a boundary between two dielectrics: with no free charge inside it, the flux of \(\mathbf D\) through its two faces must cancel, so \(D_n\) is the same on both sides. Run a thin rectangular loop across the boundary: the circulation of an electrostatic field is zero, so \(E_t\) is the same on both sides. Together these bend every field line.

Try: Switch to the dielectric rod, drag the gold point around it and compare the two angles in the readout.

Writing \(\tan\theta=E_t/E_n\) for the angle from the normal, \(E_t\) is unchanged while \(E_n=D_n/\varepsilon\) is cut by \(\varepsilon\), so \(\tan\theta_2/\tan\theta_1=\varepsilon_2/\varepsilon_1\): lines bend away from the normal on entering a material of higher permittivity, the opposite of light entering glass, and there is no critical angle. The figure draws lines of \(\mathbf D\) as level curves of a stream function, which is continuous across the boundary, so the lines are continuous and their spacing measures \(|\mathbf D|\).

Switch to the dielectric rod and the same two rules, applied at every point of a circle, fix the whole solution: the field inside the rod is exactly uniform, \(E_{\rm in}=2\varepsilon_1E_0/(\varepsilon_1+\varepsilon_2)\), and outside it is the applied field plus that of a line dipole. Drag the gold point around the rod: the readout measures the two angles there and finds the same ratio \(\varepsilon_2/\varepsilon_1\) everywhere. The surface charge \(\sigma_b=\varepsilon_0(E_{1n}-E_{2n})\) is the bound charge of both media together.""",
 r"""二つの誘電体の境界をまたいで薄い円筒をとります。中に自由電荷がなければ、二つの面を通る \(\mathbf D\) の流束は打ち消し合わなければならないので、\(D_n\) は両側で等しくなります。境界をまたいで細い長方形のループをとると、静電場の周回積分は 0 なので、\(E_t\) が両側で等しくなります。この二つが合わさって、すべての力線が曲がります。

試す：誘電体の棒に切り替え、金色の点を棒のまわりでドラッグして、読み取り欄の二つの角度を比べてください。

法線からの角度を \(\tan\theta=E_t/E_n\) と書くと、\(E_t\) は変わらず、\(E_n=D_n/\varepsilon\) は \(\varepsilon\) で割られるので、\(\tan\theta_2/\tan\theta_1=\varepsilon_2/\varepsilon_1\) となります。誘電率の大きい物質に入ると力線は法線から離れる向きに曲がり、光がガラスに入るときとは逆で、臨界角もありません。図では \(\mathbf D\) の線を、境界で連続な流れ関数の等高線として描いているので、線はつながっていて、その間隔が \(|\mathbf D|\) を表します。

誘電体の棒に切り替えると、円周上のすべての点に同じ二つの規則を当てはめることで、解の全体が決まります。棒の中の場はちょうど一様で \(E_{\rm in}=2\varepsilon_1E_0/(\varepsilon_1+\varepsilon_2)\)、外側は加えた場に線双極子の場を足したものです。金色の点を棒のまわりでドラッグしてください。読み取り欄はその点での二つの角度を測り、どこでも同じ比 \(\varepsilon_2/\varepsilon_1\) になることを示します。表面電荷 \(\sigma_b=\varepsilon_0(E_{1n}-E_{2n})\) は、両方の媒質の分極電荷を合わせたものです。""",
 [('Boundary conditions','境界条件',r"\begin{aligned}D_{1n}&=D_{2n}\\E_{1t}&=E_{2t}\end{aligned}"),
  ('Bending of the lines','力線の屈折',r"\frac{\tan\theta_2}{\tan\theta_1}=\frac{\varepsilon_2}{\varepsilon_1}"),
  ('Field inside the rod','棒の中の場',r"\mathbf E_{\rm in}=\frac{2\varepsilon_1}{\varepsilon_1+\varepsilon_2}\mathbf E_0"),
  ('Surface charge','表面電荷',r"\sigma_b=2\varepsilon_0E_0\frac{\varepsilon_2-\varepsilon_1}{\varepsilon_2+\varepsilon_1}\cos\beta")],
 r'A field in air meets glass with \(\varepsilon_2=4\) at \(40^\circ\) from the normal. Then \(\tan\theta_2=4\tan40^\circ=3.356\) and \(\theta_2=73.4^\circ\). The tangential part \(\sin40^\circ=0.643\) is kept and the normal part drops from \(\cos40^\circ=0.766\) to \(0.192\), so \(|\mathbf E_2|=0.671|\mathbf E_1|\), while \(|\mathbf D_2|=4\times0.671=2.68\,|\mathbf D_1|\). The surface charge is \(\varepsilon_0E_1\cos40^\circ(1/4-1)=-0.575\,\varepsilon_0E_1\). A glass rod of the same permittivity in a field \(E_0\) has \(E_{\rm in}=2/5\,E_0\) inside it.',
 r'空気中の場が、法線から \(40^\circ\) の角度で \(\varepsilon_2=4\) のガラスに入ります。すると \(\tan\theta_2=4\tan40^\circ=3.356\)、\(\theta_2=73.4^\circ\) です。接線成分 \(\sin40^\circ=0.643\) はそのままで、法線成分は \(\cos40^\circ=0.766\) から \(0.192\) に下がるので、\(|\mathbf E_2|=0.671|\mathbf E_1|\)、一方 \(|\mathbf D_2|=4\times0.671=2.68\,|\mathbf D_1|\) です。表面電荷は \(\varepsilon_0E_1\cos40^\circ(1/4-1)=-0.575\,\varepsilon_0E_1\) です。同じ誘電率のガラスの棒を場 \(E_0\) の中に置くと、中の場は \(E_{\rm in}=2/5\,E_0\) になります。',
 r'The rules assume no free charge on the boundary. If there is free surface charge \(\sigma_f\), \(D_n\) jumps by \(\sigma_f\) and the refraction law no longer holds. The rod is infinitely long and seen end on; a dielectric sphere in a uniform field also has a uniform interior field, but with the factor \(3\varepsilon_1/(\varepsilon_2+2\varepsilon_1)\). Fields are in units of the applied field and lengths in units of the radius.',
 r'これらの規則は、境界に自由電荷がないことを前提にしています。自由な表面電荷 \(\sigma_f\) があると \(D_n\) は \(\sigma_f\) だけ跳び、屈折の法則は成り立ちません。棒は無限に長く、端から見ています。一様な場の中の誘電体の球も内部の場は一様ですが、係数は \(3\varepsilon_1/(\varepsilon_2+2\varepsilon_1)\) になります。場は加えた場を単位とし、長さは半径を単位とします。',
 'Why do electric field lines bend away from the normal when they enter a material of higher permittivity?','誘電率の大きい物質に入ると、電場の力線が法線から離れる向きに曲がるのはなぜですか？',
 r'The tangential component of \(E\) is unchanged but the normal component is divided by the permittivity, because \(D_n=\varepsilon E_n\) is continuous. A smaller normal part with the same tangential part means a larger angle from the normal.',
 r'\(D_n=\varepsilon E_n\) が連続なので、\(E\) の接線成分は変わらず、法線成分は誘電率で割られます。接線成分が同じで法線成分が小さくなれば、法線からの角度は大きくなります。',
 [c('mode','Boundary','境界',0,1,1,0,[['Plane','平面'],['Dielectric rod','誘電体の棒']]),p('e1',r'Permittivity \(\varepsilon_1\) (above or outside)',r'誘電率 \(\varepsilon_1\)（上または外側）',1,10,0.1,1),p('e2',r'Permittivity \(\varepsilon_2\) (below or inside)',r'誘電率 \(\varepsilon_2\)（下または内側）',1,10,0.1,4),p('th','Angle of the applied field from the vertical (°)','加える場の鉛直からの角度（°）',0,80,1,40),p('pb','Point on the rod (°)','棒の上の点（°）',0,355,5,300)]),
L('fim-hysteresis','3. Magnetization and the hysteresis loop','3. 磁化とヒステリシスループ',
 r"""A Rowland ring is the cleanest magnetic experiment there is: a closed ring of steel wound with \(N\) turns, so that a current \(I\) makes a field \(H=NI/2\pi R\) that runs round inside the metal with no ends and no poles. The steel answers with a magnetization \(M\), and the flux density is \(B=\mu_0(H+M)\).

Try: Drag the gold point round the loop or press Play: the flux in the cut-away ring follows, and stays when the current is zero.

In a ferromagnet \(M\) is huge, hundreds or thousands of times \(H\), because neighboring atomic moments are locked parallel into domains, and an applied field grows the domains that point its way. Their walls snag on defects and jump, so the process is irreversible: bring the current back to zero and the ring stays magnetized at the remanence \(B_r\); drive it negative and \(B\) reaches zero only at the coercive field \(-H_c\).

The figure uses the Jiles–Atherton model, which writes \(M\) as a reversible part that follows the anhysteretic curve \(M_s\,\mathcal L(H_e/a)\), with \(\mathcal L(x)=\coth x-1/x\) the Langevin function and \(H_e=H+\alpha M\) the field including the pull of neighboring domains, plus an irreversible part dragged behind it by a pinning strength \(k\).

The loop's area \(\oint H\,dB\) is energy per unit volume turned into heat on each cycle, which is why transformer cores are made of soft silicon steel with a thin loop, and permanent magnets of hard steel with a fat one. The peak field is set in units of \(H_{\rm ref}\): 5 kA/m for mild steel, 0.6 kA/m for silicon steel and 45 kA/m for magnet steel.""",
 r"""ローランドリングは、もっともすっきりした磁気の実験です。鋼の閉じた環に \(N\) 回巻いた導線があり、電流 \(I\) は端も極もない場 \(H=NI/2\pi R\) を金属の中に一周させます。鋼は磁化 \(M\) で応え、磁束密度は \(B=\mu_0(H+M)\) になります。

試す：金色の点をループに沿ってドラッグするか、再生を押してください。切り取った環の中の磁束がそれに従い、電流が 0 でも残ります。

強磁性体では隣り合う原子の磁気モーメントが平行にそろって磁区をつくり、加えた場はその向きの磁区を成長させるので、\(M\) は \(H\) の数百倍から数千倍にもなります。磁区の壁は欠陥に引っかかって跳ぶので、この過程は不可逆です。電流を 0 に戻しても環は残留磁束密度 \(B_r\) で磁化したままで、逆向きに流して保磁力 \(-H_c\) に達したときにはじめて \(B\) が 0 になります。

図はジャイルズ・アサートン模型を使っています。この模型では \(M\) を、無履歴曲線 \(M_s\,\mathcal L(H_e/a)\) に従う可逆な部分と、ピン止めの強さ \(k\) によってその後ろに引きずられる不可逆な部分に分けます。\(\mathcal L(x)=\coth x-1/x\) はランジュバン関数、\(H_e=H+\alpha M\) は隣の磁区からの引きを含めた場です。

ループの面積 \(\oint H\,dB\) は、1 周期ごとに単位体積あたりで熱に変わるエネルギーです。変圧器の鉄心がループの細い軟らかいケイ素鋼でつくられ、永久磁石がループの太い硬い鋼でつくられるのはそのためです。最大の場は \(H_{\rm ref}\) を単位として設定します。軟鋼では 5 kA/m、ケイ素鋼では 0.6 kA/m、磁石鋼では 45 kA/m です。""",
 [('Field of the winding','巻線の場',r"H=\frac{NI}{2\pi R}"),
  ('Flux density','磁束密度',r"\mathbf B=\mu_0(\mathbf H+\mathbf M)"),
  ('Curve without history','無履歴曲線',r"\begin{aligned}M_{\rm an}&=M_s\Bigl[\coth\frac{H_e}{a}-\frac{a}{H_e}\Bigr]\\\ H_e&=H+\alpha M\end{aligned}"),
  ('Jiles–Atherton model','ジャイルズ・アサートン模型',r"\begin{aligned}&\frac{dM_{\rm irr}}{dH}=\frac{M_{\rm an}-M_{\rm irr}}{\delta k-\alpha(M_{\rm an}-M_{\rm irr})}\\&M=cM_{\rm an}+(1-c)M_{\rm irr}\end{aligned}")],
 r"For the mild steel model driven to \(7.5\) kA/m, the loop crosses \(H=0\) at \(B_r=0.630\) T and \(B=0\) at \(H_c=316\) A/m. With \(N=200\) turns on a ring of mean radius 5 cm, the reverse current that demagnetizes it is \(I=H_c\,2\pi R/N=316\times0.314/200=0.496\) A. The loop's area is \(2.27\ \mathrm{kJ/m^3}\) per cycle: at 50 Hz that is \(113\ \mathrm{kW/m^3}\), or about \(14\) W per kilogram of steel, which is why real transformer cores use silicon steel, whose model loop here loses about \(0.41\ \mathrm{kJ/m^3}\) per cycle.",
 r'軟鋼の模型を \(7.5\) kA/m まで振ると、ループは \(B_r=0.630\) T で \(H=0\) を横切り、\(H_c=316\) A/m で \(B=0\) を横切ります。平均半径 5 cm の環に \(N=200\) 回巻いてあると、消磁に必要な逆向きの電流は \(I=H_c\,2\pi R/N=316\times0.314/200=0.496\) A です。ループの面積は 1 周期あたり \(2.27\ \mathrm{kJ/m^3}\) で、50 Hz なら \(113\ \mathrm{kW/m^3}\)、鋼 1 キログラムあたりおよそ \(14\) W になります。実際の変圧器の鉄心にケイ素鋼を使うのはそのためで、ここでのケイ素鋼の模型のループは 1 周期あたり約 \(0.41\ \mathrm{kJ/m^3}\) しか失いません。',
 r'The Jiles–Atherton model is a phenomenological fit with five parameters, not a calculation from domains; the parameter sets here are chosen to resemble each kind of steel, not to match a datasheet. Eddy currents, which add to the loss at mains frequency, are left out, and so is the slow aging of real magnets. A quarter of the ring is cut away to show the flux; a real gap would shear the loop over and change the result.',
 r'ジャイルズ・アサートン模型は 5 つのパラメータをもつ現象論的なあてはめで、磁区からの計算ではありません。ここでのパラメータは、それぞれの種類の鋼に似せて選んだもので、特定の製品のデータに合わせたものではありません。商用周波数で損失を増やす渦電流と、実際の磁石のゆっくりした劣化は省いています。磁束が見えるように環の 4 分の 1 を切り取って描いていますが、本当にすき間があればループは傾き、結果は変わります。',
 'Why does a permanent magnet need a material with a wide hysteresis loop?','永久磁石には、ヒステリシスループの広い材料が必要なのはなぜですか？',
 r'It must keep a large remanence \(B_r\) with no current, and resist being demagnetized by stray and self fields, which takes a large coercivity \(H_c\). Both mean a wide, tall loop; a transformer core wants the opposite, a thin loop that wastes little energy per cycle.',
 r'電流がなくても大きな残留磁束密度 \(B_r\) を保ち、外からの場や自分自身の場で消磁されないようにする必要があり、それには大きな保磁力 \(H_c\) がいります。どちらも幅が広く背の高いループを意味します。変圧器の鉄心はその逆で、1 周期あたりの損失が少ない細いループが望まれます。',
 [c('mat','Material','材料',0,2,1,0,[['Mild steel','軟鋼'],['Silicon steel','ケイ素鋼'],['Magnet steel','磁石鋼']]),p('amp',r'Peak field \(H_{\max}/H_{\rm ref}\)',r'最大の場 \(H_{\max}/H_{\rm ref}\)',0.2,3,0.05,1.5),p('ph','Point on the cycle (°)','周期上の位置（°）',0,360,1,90)])])
