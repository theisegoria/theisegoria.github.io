# Addition by hand: particles in matter (exec'd by build.py). Lab 3 is 3D.
add_expansion('particles-in-matter','Particles in matter: energy loss and detectors','物質中の粒子：エネルギー損失と検出器',r"A charged particle crossing matter gives up energy to the electrons it passes, and how that loss depends on speed, charge and medium, through ionization, electromagnetic showers and Cherenkov light, is what every particle detector and every proton therapy plan is built on.",r"物質を横切る荷電粒子は通り過ぎる電子にエネルギーを渡します。その損失が速さ、電荷、媒質にどう依存するかは、電離、電磁シャワー、チェレンコフ光を通じて、あらゆる粒子検出器と陽子線治療の計画の土台になっています。",'physics',r"Special relativity (\(\beta\), \(\gamma\), momentum and energy), Rutherford scattering, logarithms and exponential attenuation, and basic electromagnetism",r"特殊相対論（\(\beta\)、\(\gamma\)、運動量とエネルギー）、ラザフォード散乱、対数と指数関数的な減衰、電磁気学の基礎",'Particle Data Group · Passage of particles through matter (Review of Particle Physics, 2024)','https://pdg.lbl.gov/2024/reviews/rpp2024-rev-passage-particles-matter.pdf',[
L('pim-bethe','1. The Bethe formula and the Bragg peak','1. ベーテの式とブラッグピーク',
 r"""A charged particle moving through matter pulls on every electron it passes. An electron at impact parameter \(b\) receives a sideways kick \(\Delta p=2ze^2/(4\pi\varepsilon_0bv)\) and carries off the energy \((\Delta p)^2/2m_e\), which grows as the particle slows down. Adding up the electrons in a slab, with the closest collisions limited by the largest energy transfer kinematics allows, \(T_{\max}\), and the most distant ones by the binding of the electrons, measured by the mean excitation energy \(I\), gives the Bethe formula.

Try: Choose the material for the left panel, and drag the Bragg peak to a depth.

The mean loss per unit areal density, \(-\langle dE/dx\rangle\), depends on the projectile only through its charge \(z\) and speed \(\beta\), and on the material mainly through \(Z/A\), with \(I\) appearing only inside a logarithm. At low speed the loss falls as \(1/\beta^2\). It reaches a broad minimum near \(\beta\gamma\approx3.5\), where the particle is minimum ionizing, about \(2\) MeV cm²/g in water and \(1.1\) in lead.

At higher energy it rises slowly as \(\ln\beta\gamma\), until the polarization of the medium screens the distant electrons (the density effect \(\delta\)) and flattens the curve into the Fermi plateau. Plotted against momentum instead of \(\beta\gamma\), the curves for \(\mu\), \(\pi\), K and p separate, which is how tracking detectors identify slow particles from their ionization.

For a single particle the \(1/\beta^2\) rise has a striking consequence. A proton deposits little energy while it is fast, but as it slows its loss climbs ever faster, so the dose piles up in a sharp Bragg peak just before the particle stops, and almost nothing lies beyond it. The range \(R\), the depth at which the energy runs out, is the integral of \(dE\) divided by the stopping power.

It grows roughly as \(E^{1.77}\), so the depth of the peak is set by the beam energy. That is the basis of proton therapy: choose the energy so that the peak sits in the tumor and the healthy tissue behind it is spared.""",
 r"""物質中を進む荷電粒子は、通り過ぎるすべての電子を引っ張ります。衝突径数 \(b\) の電子は横向きの力積 \(\Delta p=2ze^2/(4\pi\varepsilon_0bv)\) を受け、エネルギー \((\Delta p)^2/2m_e\) を持ち去ります。これは粒子が遅くなるほど大きくなります。層の中の電子について足し合わせ、最も近い衝突を運動学が許す最大のエネルギー移行 \(T_{\max}\) で、最も遠い衝突を電子の束縛、つまり平均励起エネルギー \(I\) で打ち切ると、ベーテの式が得られます。

試す：左の図の物質を選び、ブラッグピークを好きな深さまでドラッグしてください。

面密度あたりの平均損失 \(-\langle dE/dx\rangle\) は、入射粒子にはその電荷 \(z\) と速さ \(\beta\) を通じてだけ依存し、物質には主に \(Z/A\) を通じて依存し、\(I\) は対数の中にしか現れません。遅いときは損失は \(1/\beta^2\) のように減ります。\(\beta\gamma\approx3.5\) 付近でゆるやかな最小に達し、そこで粒子は最小電離粒子となり、損失は水で約 \(2\) MeV cm²/g、鉛で \(1.1\) です。

さらにエネルギーが高いと \(\ln\beta\gamma\) のようにゆっくり増えますが、やがて媒質の分極が遠くの電子を遮蔽し（密度効果 \(\delta\)）、曲線はフェルミ・プラトーに平らになります。\(\beta\gamma\) ではなく運動量に対して描くと、\(\mu\)、\(\pi\)、K、p の曲線は分かれます。飛跡検出器が遅い粒子を電離の量から見分けるのはこのためです。

一つの粒子にとって、\(1/\beta^2\) の増加は印象的な結果をもたらします。陽子は速いうちはあまりエネルギーを落としませんが、遅くなるにつれて損失がますます速く増えるので、止まる直前の鋭いブラッグピークに線量が積み上がり、その先にはほとんど何も残りません。エネルギーが尽きる深さである飛程 \(R\) は、\(dE\) を阻止能で割った積分です。

飛程はおよそ \(E^{1.77}\) のように増えるので、ピークの深さはビームのエネルギーで決まります。これが陽子線治療の基礎です。ピークが腫瘍に来るようにエネルギーを選べば、その奥の健康な組織は守られます。""",
 [('Bethe formula','ベーテの式',r"\begin{aligned}-\Big\langle\frac{dE}{dx}\Big\rangle={}&Kz^2\frac{Z}{A}\frac{1}{\beta^2}\Big[\frac12\ln\frac{2m_ec^2\beta^2\gamma^2T_{\max}}{I^2}\\&\quad{}-\beta^2-\frac{\delta(\beta\gamma)}{2}\Big]\end{aligned}"),
  ('Range','飛程',r"R(E)=\int_0^{E}\frac{dE'}{\rho\,|dE'/dx|}")],
 r"A \(150\) MeV proton has \(\gamma=1.160\) and \(\beta\gamma=0.588\), so \(\beta^2=0.257\). The Bethe formula gives \(5.40\) MeV cm²/g in water, \(2.7\) times the minimum-ionizing value. Integrating \(1/S\) down from \(150\) MeV gives a range of \(15.9\) cm, and the peak lies at \(15.7\) cm with about five times the entrance dose. At \(10\) MeV, near the end of the track, the loss is \(45.5\) MeV cm²/g, more than eight times the entrance value.",
 r"\(150\) MeV の陽子は \(\gamma=1.160\)、\(\beta\gamma=0.588\) なので \(\beta^2=0.257\) です。ベーテの式は水中で \(5.40\) MeV cm²/g を与え、最小電離の値の \(2.7\) 倍です。\(150\) MeV から \(1/S\) を積分すると飛程は \(15.9\) cm で、ピークは \(15.7\) cm にあり、入口の約 5 倍の線量です。飛跡の終わり近くの \(10\) MeV では損失は \(45.5\) MeV cm²/g で、入口の 8 倍を超えます。",
 r"The Bethe formula holds for about \(0.1\lesssim\beta\gamma\lesssim1000\); at lower speeds shell corrections and electron capture matter, and at higher energies radiative losses take over. The curves are means: the energy left in a thin layer follows a skewed Landau distribution whose most probable value is well below the mean. The Bragg curve is for one beam energy with range straggling and a linear loss of protons to nuclear reactions; clinical beams also have an energy spread that broadens the peak. Electrons are not covered: above the critical energy they lose energy mainly by bremsstrahlung.",
 r"ベーテの式が成り立つのはおよそ \(0.1\lesssim\beta\gamma\lesssim1000\) の範囲です。もっと遅いと殻補正や電子捕獲が効き、もっと高いエネルギーでは放射損失が主になります。曲線は平均です。薄い層に落とされるエネルギーは偏ったランダウ分布に従い、その最頻値は平均よりかなり小さくなります。ブラッグ曲線は単一エネルギーのビームについてのもので、飛程のふらつきと核反応による陽子の線形な減少を含みます。臨床のビームにはエネルギーの広がりもあり、ピークが広がります。電子はここでは扱いません。臨界エネルギーより上では電子は主に制動放射でエネルギーを失います。",
 'Why does a proton deposit most of its energy at the end of its track rather than at the start?','陽子がエネルギーの大部分を飛跡の始めではなく終わりで落とすのはなぜですか？',
 r"Its rate of energy loss grows as \(1/\beta^2\) as it slows, so the last few millimeters, where it is slowest, receive the most energy per unit length. Once it stops, nothing is left for the tissue beyond.",
 r"遅くなるにつれてエネルギー損失の割合が \(1/\beta^2\) のように増えるので、最も遅い最後の数ミリメートルが単位長さあたり最も多くのエネルギーを受け取ります。止まってしまえば、その先の組織に渡すものは何も残りません。",
 [c('mat','Material for the energy-loss curves','エネルギー損失の曲線の物質',0,2,1,0,[['Water','水'],['Silicon','シリコン'],['Lead','鉛']]),p('E','Proton beam energy (MeV)','陽子線のエネルギー（MeV）',50,250,1,150)]),
L('pim-shower','2. Electromagnetic showers: radiation length and the depth of maximum','2. 電磁シャワー：放射長と最大の深さ',
 r"""Above a few tens of MeV, electrons lose energy mainly by bremsstrahlung in the fields of nuclei, and photons disappear mainly by producing electron and positron pairs. Both processes are governed by one length, the radiation length \(X_0\): an electron's energy falls as \(e^{-x/X_0}\), and a photon converts after a mean free path of \(\tfrac97X_0\). \(X_0\) shrinks roughly as \(1/Z^2\) per atom, from \(36\) cm in water to \(5.6\) mm in lead.

Try: Change the energy over three decades and watch the maximum move by only a few \(X_0\), then drag the back of the calorimeter to see how much leaks out.

A high-energy electron entering a block therefore radiates photons, which make pairs, which radiate again, and the number of particles multiplies into an electromagnetic shower. Heitler's toy model captures the mechanism. Every \(X_0\ln2\) each particle splits into two of half its energy, so after \(n\) steps there are \(2^n\) particles of energy \(E_0/2^n\). Multiplication stops at the critical energy \(E_c\), where ionization losses equal radiation losses (\(7.4\) MeV in lead, \(78\) MeV in water); below it the particles simply range out.

The model predicts that the number of particles at the maximum is about \(E_0/E_c\) and that the maximum lies at the depth \(X_0\ln(E_0/E_c)\): the shower grows in proportion to the energy in size, but only logarithmically in depth. Simulations and measurements refine this into a gamma-distribution profile in \(t=x/X_0\), with \(b\approx0.5\) and the maximum at \(t_{\max}=(a-1)/b=\ln(E_0/E_c)+C\), where \(C=-0.5\) for an electron and \(+0.5\) for a photon, which must convert first.

The lateral spread comes from multiple scattering of the low-energy electrons and is measured by the Molière radius \(R_M\). A calorimeter is built deep enough to contain the shower: the lead tungstate crystals of the CMS experiment at CERN are \(23\) cm long, \(25.8\,X_0\), and \(2.2\) cm wide, about one Molière radius.""",
 r"""数十 MeV を超えると、電子は主に原子核の場の中での制動放射でエネルギーを失い、光子は主に電子と陽電子の対を作って消えます。どちらの過程も一つの長さ、放射長 \(X_0\) で決まります。電子のエネルギーは \(e^{-x/X_0}\) のように減り、光子は平均自由行程 \(\tfrac97X_0\) で対に変わります。\(X_0\) は原子あたりおよそ \(1/Z^2\) のように短くなり、水の \(36\) cm から鉛の \(5.6\) mm まで変わります。

試す：エネルギーを 3 桁にわたって変え、最大が数 \(X_0\) しか動かないことを見てください。それからカロリメータの後端をドラッグして、どれだけ漏れ出すかを確かめてください。

ですから高エネルギーの電子がブロックに入ると光子を放射し、光子は対を作り、それがまた放射し、粒子の数は増えていって電磁シャワーになります。ハイトラーの簡単な模型がこの仕組みをとらえています。\(X_0\ln2\) ごとに各粒子はエネルギーが半分の二つに分かれるので、\(n\) 段のあとにはエネルギー \(E_0/2^n\) の粒子が \(2^n\) 個あります。増殖は、電離損失と放射損失が等しくなる臨界エネルギー \(E_c\)（鉛で \(7.4\) MeV、水で \(78\) MeV）で止まり、それより下では粒子はただ止まるまで進みます。

この模型によれば、最大時の粒子数はおよそ \(E_0/E_c\) で、最大は深さ \(X_0\ln(E_0/E_c)\) にあります。シャワーの大きさはエネルギーに比例して増えますが、深さは対数的にしか増えません。シミュレーションと測定はこれを \(t=x/X_0\) についてのガンマ分布の形に精密化します。\(b\approx0.5\) で、最大は \(t_{\max}=(a-1)/b=\ln(E_0/E_c)+C\) にあり、\(C\) は電子なら \(-0.5\)、まず対に変わらなければならない光子なら \(+0.5\) です。

横の広がりは低エネルギーの電子の多重散乱から生じ、モリエール半径 \(R_M\) で測られます。カロリメータはシャワーが収まるだけの深さに作られます。CERN の CMS 実験のタングステン酸鉛の結晶は長さ \(23\) cm、つまり \(25.8\,X_0\) で、幅は \(2.2\) cm、ほぼモリエール半径一つ分です。""",
 [('Profile in depth','深さ方向の分布',r"\begin{aligned}\frac{1}{E_0}\frac{dE}{dt}&=\frac{b\,(bt)^{a-1}e^{-bt}}{\Gamma(a)}\\[4pt]t&=\frac{x}{X_0}\end{aligned}"),
  ('Depth of the maximum','最大の深さ',r"t_{\max}=\frac{a-1}{b}=\ln\frac{E_0}{E_c}+C"),
  ('Particles at the maximum','最大時の粒子数',r"N_{\max}\approx\frac{E_0}{E_c}"),
  ('Molière radius','モリエール半径',r"R_M=\frac{21.2\,\mathrm{MeV}}{E_c}\,X_0")],
 r"A \(50\) GeV electron in lead tungstate (\(X_0=0.89\) cm, \(E_c=9.64\) MeV) has \(E_0/E_c\approx5190\), so Heitler's model gives about \(5000\) particles at the maximum, reached at \(\ln5190\approx8.6\,X_0\). The gamma profile puts \(t_{\max}\) at \(8.05\,X_0\), \(7.2\) cm into the crystal. A \(25.8\,X_0\) crystal contains \(99.6\) percent of the energy, and the Molière radius is \(1.96\) cm.",
 r"タングステン酸鉛（\(X_0=0.89\) cm、\(E_c=9.64\) MeV）中の \(50\) GeV の電子では \(E_0/E_c\approx5190\) なので、ハイトラーの模型によれば最大時の粒子数は約 \(5000\) 個で、最大は \(\ln5190\approx8.6\,X_0\) にあります。ガンマ分布の形では \(t_{\max}\) は \(8.05\,X_0\)、結晶の入口から \(7.2\) cm です。\(25.8\,X_0\) の結晶にはエネルギーの \(99.6\) パーセントが収まり、モリエール半径は \(1.96\) cm です。",
 r"Heitler's model is schematic: real showers fluctuate, the splittings are unequal, and it overestimates the ratio of electrons to photons. The gamma profile with \(b=0.5\) is a fit that is good near the maximum but underestimates the long tail, so the containment computed from it is slightly optimistic at large depths. Hadronic showers are a different matter, governed by the much longer nuclear interaction length.",
 r"ハイトラーの模型は模式的です。実際のシャワーはゆらぎ、分岐は不均等で、模型は電子と光子の比を大きく見積もりすぎます。\(b=0.5\) のガンマ分布の形は最大付近ではよく合う当てはめですが、長い裾を小さく見積もるので、そこから計算した収まる割合は深いところでやや楽観的です。ハドロンシャワーは別もので、ずっと長い核相互作用長で決まります。",
 'Why does doubling the electron energy move the shower maximum by only about 0.7 radiation lengths?','電子のエネルギーを 2 倍にしても、シャワーの最大が放射長の約 0.7 倍しか動かないのはなぜですか？',
 r"The depth of the maximum grows as \(\ln E_0\), and \(\ln2\approx0.69\): one more halving step is needed before the energy per particle falls to \(E_c\).",
 r"最大の深さは \(\ln E_0\) のように増え、\(\ln2\approx0.69\) だからです。粒子あたりのエネルギーが \(E_c\) に下がるまでに、半分にする段階がもう一つ必要になるだけです。",
 [p('lE',r'Energy \(\log_{10}(E_0/\mathrm{GeV})\)',r'エネルギー \(\log_{10}(E_0/\mathrm{GeV})\)',0,3,0.05,1),c('mat','Absorber','吸収体',0,3,1,1,[['Lead','鉛'],['Lead tungstate','タングステン酸鉛'],['Cesium iodide','ヨウ化セシウム'],['Water','水']]),c('part','Incoming particle','入射粒子',0,1,1,0,[['Electron','電子'],['Photon','光子']]),p('L',r'Calorimeter depth in \(X_0\)',r'カロリメータの深さ（\(X_0\) 単位）',5,40,0.5,25)]),
L('pim-cherenkov','3. Cherenkov light: the angle that tells the mass','3. チェレンコフ光：質量を教える角度',
 r"""A charged particle that moves through a medium faster than light does in that medium, \(\beta c>c/n\), emits Cherenkov radiation, the optical analogue of a sonic boom. Each point of the track sends out a spherical wavelet at speed \(c/n\). In a time \(t\) the particle moves \(\beta ct\) while the wavelets reach \(ct/n\), so their envelope is a cone with \(\cos\theta_c=1/(n\beta)\).

Try: Choose the particle and its momentum, and drag the track to tilt it.

Below the threshold \(\beta=1/n\) there is no light at all, and as \(\beta\to1\) the angle saturates at \(\theta_{\max}=\arccos(1/n)\): \(41.4^\circ\) in water and \(3.0^\circ\) in the gas C4F10. The Frank–Tamm formula gives the number of photons per unit length and wavelength, \(2\pi\alpha z^2\sin^2\theta_c/\lambda^2\), about \(370\sin^2\theta_c\) photons per cm for each eV of photon energy, so a relativistic muon in water emits some \(330\) photons per centimeter between \(300\) and \(600\) nm.

The light is faint, less than a thousandth of the energy lost to ionization, but its angle carries the particle's speed. Combined with a momentum measured from the curvature of the track in a magnetic field, the speed gives the mass, \(m=p/(\beta\gamma c)\), and so the identity of the particle.

Detectors exploit this in two ways. Ring-imaging Cherenkov counters focus the cone onto a plane of photon detectors and measure the radius of the ring; LHCb uses gas radiators to tell pions from kaons up to about \(100\) GeV/\(c\). Large water tanks lined with photomultipliers, such as Super-Kamiokande with \(50{,}000\) tonnes of water and some \(11{,}000\) tubes, see the ring the cone paints on the walls. A muon gives a sharp ring and an electron a fuzzy one, because the electron showers, and the position and timing of the ring give the direction of the neutrino that produced the particle.""",
 r"""媒質中の光の速さより速く、\(\beta c>c/n\) で進む荷電粒子は、チェレンコフ放射を出します。音速を超えたときの衝撃音の、光での類似物です。飛跡の各点は速さ \(c/n\) の球面波を出します。時間 \(t\) の間に粒子は \(\beta ct\) 進み、球面波は \(ct/n\) まで広がるので、その包絡面は \(\cos\theta_c=1/(n\beta)\) の円錐です。

試す：粒子と運動量を選び、飛跡をドラッグして傾けてください。

しきい値 \(\beta=1/n\) より下では光はまったく出ず、\(\beta\to1\) で角度は \(\theta_{\max}=\arccos(1/n)\) に飽和します。水では \(41.4^\circ\)、気体の C4F10 では \(3.0^\circ\) です。フランク・タムの公式は単位長さ、単位波長あたりの光子数 \(2\pi\alpha z^2\sin^2\theta_c/\lambda^2\) を与え、光子のエネルギー 1 eV ごとに 1 cm あたり約 \(370\sin^2\theta_c\) 個です。ですから相対論的なミュー粒子は水中で \(300\) から \(600\) nm の間に 1 cm あたり約 \(330\) 個の光子を出します。

光は弱く、電離で失うエネルギーの千分の一にも満たないのですが、その角度には粒子の速さが刻まれています。磁場中の飛跡の曲がり方から測った運動量と合わせると、速さから質量 \(m=p/(\beta\gamma c)\) が、つまり粒子の正体がわかります。

検出器はこれを二通りに使います。リングイメージ・チェレンコフ検出器は円錐を光検出器の面に集めて環の半径を測ります。LHCb は気体の放射体を使って、約 \(100\) GeV/\(c\) までパイ中間子と K 中間子を見分けます。スーパーカミオカンデのように \(50{,}000\) トンの水と約 \(11{,}000\) 本の光電子増倍管をもつ大きな水槽は、円錐が壁に描く環を見ます。ミュー粒子はくっきりした環を、電子はシャワーを起こすのでぼやけた環を作り、環の位置と時刻からその粒子を作ったニュートリノの方向がわかります。""",
 [('Cherenkov angle','チェレンコフ角',r"\cos\theta_c=\frac{1}{n\beta}"),
  ('Threshold momentum','しきい値の運動量',r"p_{\mathrm{thr}}=\frac{mc}{\sqrt{n^2-1}}"),
  ('Largest angle','最大の角度',r"\theta_{\max}=\arccos\frac1n"),
  ('Photons emitted','放出される光子数',r"\frac{d^2N}{dx\,d\lambda}=\frac{2\pi\alpha z^2}{\lambda^2}\Big(1-\frac{1}{n^2\beta^2}\Big)")],
 r"A \(1\) GeV/\(c\) muon in water has \(\beta=0.9945\), so \(\cos\theta_c=0.754\) and \(\theta_c=41.0^\circ\), close to the \(41.4^\circ\) maximum. Its threshold momentum is \(105.7/0.8815=120\) MeV/\(c\), and it emits about \(329\) photons per cm between \(300\) and \(600\) nm. At \(10\) GeV/\(c\) in C4F10 a pion radiates at \(2.89^\circ\) and a kaon at \(1.00^\circ\), so the two are easy to separate, while a muon at \(2.94^\circ\) is much harder to tell from the pion.",
 r"水中の \(1\) GeV/\(c\) のミュー粒子は \(\beta=0.9945\) なので \(\cos\theta_c=0.754\)、\(\theta_c=41.0^\circ\) で、最大値 \(41.4^\circ\) に近い値です。しきい運動量は \(105.7/0.8815=120\) MeV/\(c\) で、\(300\) から \(600\) nm の間に 1 cm あたり約 \(329\) 個の光子を出します。C4F10 中の \(10\) GeV/\(c\) では、パイ中間子は \(2.89^\circ\)、K 中間子は \(1.00^\circ\) で光を出すので二つは容易に見分けられますが、\(2.94^\circ\) のミュー粒子をパイ中間子と見分けるのはずっと難しくなります。",
 r"The refractive index depends on wavelength, so blue and red light leave at slightly different angles, which blurs real rings. The tank is drawn smaller than detectors such as Super-Kamiokande; light is emitted from a fixed \(0.6\) m of track and the energy lost along it is neglected, although a real muon's angle shrinks as it slows. Light reaching the cut-away front half of the wall is not drawn.",
 r"屈折率は波長によるので、青い光と赤い光はわずかに違う角度で出て、実際の環はぼやけます。槽はスーパーカミオカンデのような検出器より小さく描いています。光は決まった \(0.6\) m の飛跡から出るものとし、その間のエネルギー損失は無視しています。実際のミュー粒子では遅くなるにつれて角度が小さくなります。取り除いた手前半分の壁に届く光は描いていません。",
 'Why does a 300 MeV/c electron in water give Cherenkov light while a proton of the same momentum does not?','水中で、300 MeV/c の電子はチェレンコフ光を出すのに、同じ運動量の陽子が出さないのはなぜですか？',
 r"The electron has \(\beta\approx1\), above the threshold \(1/n=0.75\). The proton has \(\beta=300/\sqrt{300^2+938^2}=0.30\), far below it; a proton needs at least \(938/0.88\approx1060\) MeV/\(c\) to radiate in water.",
 r"電子は \(\beta\approx1\) で、しきい値 \(1/n=0.75\) を超えています。陽子は \(\beta=300/\sqrt{300^2+938^2}=0.30\) で、しきい値よりずっと下です。陽子が水中で光を出すには少なくとも \(938/0.88\approx1060\) MeV/\(c\) が必要です。",
 [p('lp',r'Momentum \(\log_{10}(p\,c/\mathrm{GeV})\)',r'運動量 \(\log_{10}(p\,c/\mathrm{GeV})\)',-1,1,0.01,0),c('part','Particle','粒子',0,4,1,1,[['Electron','電子'],['Muon','ミュー粒子'],['Pion','パイ中間子'],['Kaon','K 中間子'],['Proton','陽子']]),c('med','Medium','媒質',0,2,1,0,[['Water','水'],['Mineral oil','鉱油'],['C4F10 gas','C4F10 気体']]),p('tilt','Track tilt (degrees)','飛跡の傾き（度）',0,30,1,0)])])
