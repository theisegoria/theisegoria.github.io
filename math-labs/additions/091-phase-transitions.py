# Addition by hand: phase transitions (exec'd by build.py).
add_expansion('phase-transitions','Phase transitions: melting, boiling and latent heat','相転移：融解、沸騰、潜熱',r"""Heat a pan of water and its temperature climbs steadily until, at 100 °C, it stops. The flame is as hot as before and heat is still pouring in, but the thermometer does not move until the last of the water has gone. Something other than warming is using the energy.

Matter comes in phases, solid, liquid and gas, and passing from one to another means rearranging how its molecules hold on to each other, at a price in energy paid at a fixed temperature.

Which phase is stable depends on pressure as well as temperature, and the map of that dependence explains pressure cookers, freeze-drying, the weather, and why tea is poor on a mountain.""",r"""水を入れた鍋を加熱すると、温度は着実に上がっていき、100 °C で止まります。炎は前と同じように熱く、熱は流れ込み続けているのに、最後の水がなくなるまで、温度計は動きません。温める以外の何かが、エネルギーを使っているのです。

物質には、固体、液体、気体という相があります。ある相から別の相へ移るとは、分子どうしの結び付き方を組み替えることで、その代償となるエネルギーは、一定の温度で支払われます。

どの相が安定かは、温度だけでなく圧力にもよります。その依存関係の地図が、圧力鍋、フリーズドライ、天気、そして、山の上で紅茶がおいしくない理由を説明します。""",'physics','Temperature, heat and pressure; logarithms','温度、熱、圧力、対数','R. P. Feynman, R. B. Leighton and M. Sands · The Feynman Lectures on Physics, vol. I, ch. 45: Illustrations of thermodynamics','https://www.feynmanlectures.caltech.edu/I_45.html',[
L('phase-diagram','1. A map of the phases','1. 相の地図',
 r"""Fix a temperature and a pressure and a pure substance settles into whichever phase has the lowest free energy there. Plot the answer and the plane divides into regions, one for each phase, separated by lines on which two phases can sit together in balance.

Try: Change the temperature and the pressure, and see which phase the point falls in as it crosses each line.

The line between liquid and vapor is the boiling curve: it gives the pressure of vapor that the liquid can sustain at each temperature, or equally, the temperature at which the liquid boils under each pressure. For water it runs from the triple point, where it meets the other two lines, up to the critical point, where it ends. Beyond that end, liquid and gas are not distinct.

Water is unusual in one respect: its ice-liquid line leans toward lower temperature as pressure rises, because ice takes up more room than the water it melts into.""",
 r"""温度と圧力を決めると、純粋な物質は、そこで自由エネルギーが最も低い相に落ち着きます。その答えを描くと、平面は、相ごとの領域に分かれます。領域の境目は線で、その上では、二つの相がつり合って共存できます。

試す：温度と圧力を変えて、点がそれぞれの線を越えるとき、どの相に入るかを見てください。

液体と気体の間の線は、沸騰の曲線です。それぞれの温度で液体が保てる蒸気の圧力を、あるいは同じことですが、それぞれの圧力で液体が沸騰する温度を表します。水では、この線は、ほかの 2 本の線と交わる三重点から、線が終わる臨界点まで続きます。その終点より先では、液体と気体は区別できません。

水には、一つ変わった点があります。氷と液体の間の線が、圧力が上がるにつれて、低い温度のほうへ傾いているのです。氷は、融けてできる水より、多くの場所を占めるからです。""",
 [('Special points of water','水の特別な点',r"\begin{aligned}&\text{triple point: }0.01\ ^\circ\mathrm{C},\ 611.66\ \mathrm{Pa}\\&\text{critical point: }373.95\ ^\circ\mathrm{C},\ 22.064\ \mathrm{MPa}\end{aligned}"),
  ('Slope of a line','線の傾き',r"\frac{\mathrm{d}p}{\mathrm{d}T}=\frac{L}{T\,\Delta v}")],
 r'At one atmosphere water boils at 100 °C. At 3000 m the air pressure is 70 kPa and water boils at 90 °C; on the summit of Everest, at 31 kPa, it boils at 70 °C, too cool to cook rice. At twice atmospheric pressure, as in a pressure cooker, it boils at 121 °C. At 20 °C the vapor pressure is only 2.3 kPa: pump a flask of water down to that and it boils at room temperature.',
 r'1 気圧では、水は 100 °C で沸騰します。高さ 3000 m では、気圧は 70 kPa で、水は 90 °C で沸騰します。エベレストの頂上では 31 kPa で、沸点は 70 °C になり、米を炊くには低すぎます。圧力鍋の中のように、大気圧の 2 倍では、121 °C で沸騰します。20 °C での蒸気圧は 2.3 kPa しかありません。水の入ったフラスコをその圧力まで減圧すると、水は室温で沸騰します。',
 r'The liquid-vapor line is an accurate fit to measurements. The ice lines are simplified: one form of ice, a straight melting line good to a few hundred atmospheres, and a single latent heat of sublimation. At very high pressures ice has more than a dozen other crystal forms, with melting lines that lean the ordinary way. The diagram says what is stable, not how fast it is reached: clean water can be cooled below zero or heated above boiling without changing phase.',
 r'液体と気体の間の線は、測定値に正確に合わせたものです。氷の線は、単純にしてあります。氷の形は一つだけ、融解の線は数百気圧までよく合う直線、昇華の潜熱は一つの値としています。非常に高い圧力では、氷には十数種類の別の結晶の形があり、それらの融解の線は、ふつうの向きに傾いています。この図は、何が安定かを示すもので、そこにどれだけ速く達するかは示しません。きれいな水は、相を変えずに、0 °C より下まで冷やしたり、沸点より上まで熱したりできます。',
 r'On Mars the air pressure at the surface is about 600 Pa. What happens to a block of ice put out in the sun there?',r'火星の地表の気圧は、約 600 Pa です。そこで、氷のかたまりを日なたに置くと、どうなりますか。',
 r'It is just below the triple-point pressure, so liquid water is not stable. As the ice warms it turns straight to vapor without melting, as dry ice does on Earth.',
 r'三重点の圧力をわずかに下回っているので、液体の水は安定ではありません。氷は、温まると、地球でのドライアイスのように、融けずに、そのまま水蒸気になります。',
 [p('t','Temperature (°C)','温度（°C）',-60,420,1,20),p('lp','Pressure (power of ten, in Pa)','圧力（Pa、10 の何乗か）',1,8.5,0.05,5)]),
L('heating-curve','2. Heat that does not warm','2. 温めない熱',
 r"""Joseph Black noticed in the 1760s that snow does not all melt the instant the air rises above freezing, as it would if a trifle of heat were enough. Melting needs a great deal of heat, which goes in without any rise in temperature; he called it latent, hidden.

Try: Add heat steadily and watch for the two stretches where the temperature stands still.

For water, melting a kilogram of ice takes 334 kJ, as much as heating the resulting water to 80 °C. Boiling it away takes 2257 kJ, more than five times the heat that brought it from 0 to 100 °C. The energy has not vanished. It is the work of loosening molecules from their places in the crystal, and then of separating them completely against their mutual attraction, and all of it comes back when the vapor condenses and the liquid freezes. While two phases are present together the temperature is pinned.""",
 r"""ジョゼフ・ブラックは、1760 年代に、気温が氷点を超えた瞬間に雪がすべて融けるわけではないことに気づきました。わずかな熱で足りるなら、そうなるはずです。融解には多くの熱が必要で、その熱は、温度をまったく上げずに入っていきます。彼は、これを潜熱、つまり隠れた熱と呼びました。

試す：熱を少しずつ加えて、温度が止まったままになる二つの区間を見つけてください。

水では、1 kg の氷を融かすのに 334 kJ かかります。できた水を 80 °C まで温めるのと同じ量です。それを沸騰させて蒸発させるには 2257 kJ かかり、0 °C から 100 °C まで上げた熱の 5 倍を超えます。エネルギーは消えたのではありません。分子を結晶の中の位置から緩め、次に、互いの引力に逆らって完全に引き離す仕事になっています。蒸気が凝縮し、液体が凍るとき、そのすべてが戻ってきます。二つの相が共存している間、温度は固定されます。""",
 [('Heat needed','必要な熱',r"\begin{aligned}Q&=mc\,\Delta T&&\text{(warming)}\\Q&=mL&&\text{(changing phase)}\end{aligned}"),
  ('Latent heats of water','水の潜熱',r"L_f=334,\ \ L_v=2257\ \mathrm{kJ/kg}")],
 r'A kilogram of ice at −20 °C needs \(2.09\times20=42\) kJ to reach 0 °C, 334 kJ to melt, \(4.186\times100=419\) kJ to reach 100 °C and 2257 kJ to boil away: 3051 kJ in all, of which 85 per cent is latent. A 2 kW element supplies 2 kJ each second, so the stages take 0.3, 2.8, 3.5 and 18.8 minutes.',
 r'−20 °C の氷 1 kg は、0 °C になるまでに \(2.09\times20=42\) kJ、融けるのに 334 kJ、100 °C になるまでに \(4.186\times100=419\) kJ、蒸発するのに 2257 kJ を必要とします。合計で 3051 kJ で、その 85 % が潜熱です。2 kW のヒーターは毎秒 2 kJ を与えるので、各段階には、0.3 分、2.8 分、3.5 分、18.8 分かかります。',
 r'Heat capacities are taken as constant, though that of water varies by about one per cent and that of ice rather more. Everything is at one atmosphere and no heat is lost. Real heating is uneven: the water at the bottom of a pan can boil while ice still floats on top.',
 r'比熱は一定としていますが、水の比熱は約 1 %、氷の比熱はそれ以上変わります。すべて 1 気圧で、熱の損失はないものとしています。実際の加熱は一様ではありません。鍋の底の水が沸騰している間に、上にはまだ氷が浮いていることがあります。',
 r'Why does a burn from steam at 100 °C do far more harm than one from water at 100 °C?',r'100 °C の蒸気によるやけどは、100 °C の水によるやけどより、はるかにひどくなります。なぜですか。',
 r'Steam condensing on the skin gives up its latent heat, 2257 kJ for each kilogram, before it has cooled at all. The same mass of boiling water cooling to skin temperature gives up only about 270 kJ.',
 r'肌の上で凝縮する蒸気は、まったく冷える前に、1 kg あたり 2257 kJ の潜熱を放出します。同じ質量の沸騰した水が、肌の温度まで冷える間に放出するのは、約 270 kJ だけです。',
 [p('frac','Heat added (share of the whole)','加えた熱（全体に対する割合）',0,1,0.005,0.3),p('t0','Starting temperature of the ice (°C)','氷の最初の温度（°C）',-40,0,1,-20),p('m','Mass (kg)','質量（kg）',0.1,5,0.1,1),p('power','Heating power (W)','加熱の出力（W）',200,3000,100,2000)]),
L('clausius-clapeyron','3. The slope of the boiling curve','3. 沸騰の曲線の傾き',
 r"""The boiling curve and the latent heat are two views of one thing. Clapeyron showed in 1834, by running an imaginary engine on a boiling liquid, that the slope of the curve is the latent heat divided by the temperature and by the change of volume on boiling.

Try: Move the two points along the boiling curve and compare the latent heat that each pair gives.

Clausius added that a vapor far from its critical point is nearly an ideal gas, whose volume is far larger than the liquid’s, and with that the relation simplifies: the logarithm of the vapor pressure falls in a straight line against one over the absolute temperature, with a slope equal to the molar latent heat over the gas constant.

So a set of boiling points measured at different pressures, with no calorimeter at all, yields the latent heat. The exponential is the same one that appears wherever molecules must climb an energy barrier.""",
 r"""沸騰の曲線と潜熱は、一つのものを二つの面から見たものです。クラペイロンは、1834 年に、沸騰する液体で仮想的な機関を動かすことによって、曲線の傾きが、潜熱を、温度と、沸騰による体積の変化で割ったものに等しいことを示しました。

試す：沸騰の曲線の上で 2 点を動かして、それぞれの組から求まる潜熱を比べてください。

クラウジウスは、臨界点から遠い蒸気がほぼ理想気体で、その体積が液体よりはるかに大きいことを加えました。すると、関係は単純になります。蒸気圧の対数は、絶対温度の逆数に対して直線的に下がり、その傾きは、モルあたりの潜熱を気体定数で割ったものに等しくなります。

そのため、異なる圧力で測った沸点の組があれば、熱量計をまったく使わずに、潜熱が求まります。この指数関数は、分子がエネルギーの障壁を越えなければならないところに、どこでも現れるものと同じです。""",
 [('Latent heat from two points','2 点から求める潜熱',r"\begin{aligned}&\frac{\mathrm{d}\ln p}{\mathrm{d}(1/T)}=-\frac{L_m}{R}\\&\Longrightarrow\quad L_m=R\,\frac{\ln(p_2/p_1)}{1/T_1-1/T_2}\end{aligned}")],
 r'Water’s vapor pressure is 70.2 kPa at 90 °C and 101.4 kPa at 100 °C. Then \(L_m=8.314\times\ln(101.4/70.2)/(1/363.15-1/373.15)=41.5\) kJ/mol, or 2300 kJ/kg, within 2 per cent of the measured 2257. Between 20 and 30 °C the same sum gives 2450 kJ/kg: latent heat is larger at lower temperature. Dividing the latent heat by the boiling temperature gives 109 J/mol K for water and 111 for ethanol.',
 r'水の蒸気圧は、90 °C で 70.2 kPa、100 °C で 101.4 kPa です。すると、\(L_m=8.314\times\ln(101.4/70.2)/(1/363.15-1/373.15)=41.5\) kJ/mol、つまり 2300 kJ/kg となり、測定値の 2257 と 2 % 以内で合います。20 °C と 30 °C の間で同じ計算をすると、2450 kJ/kg になります。潜熱は、低い温度のほうが大きいのです。潜熱を沸点で割ると、水では 109 J/mol K、エタノールでは 111 J/mol K です。',
 r'The straight line assumes an ideal vapor, a liquid of negligible volume and a constant latent heat. All three fail as the critical point is approached, where the latent heat falls to zero. Near one atmosphere the error is a few per cent, mostly because the vapor is slightly denser than an ideal gas. The ethanol curve is an Antoine fit, valid only over the range shown.',
 r'直線になるのは、蒸気が理想気体で、液体の体積が無視でき、潜熱が一定であると仮定した場合です。臨界点に近づくと、この三つはどれも成り立たなくなり、そこでは潜熱がゼロになります。1 気圧の付近では、誤差は数 % で、主に、蒸気が理想気体よりわずかに密度が高いことによります。エタノールの曲線はアントワンの式による近似で、図に示した範囲でのみ有効です。',
 r'Most simple liquids have nearly the same entropy of boiling, about 88 J/mol K (Trouton’s rule). Water and ethanol come out near 110. What does that say about them?',r'単純な液体の多くは、沸騰のエントロピーがほぼ同じで、約 88 J/mol K です（トルートンの規則）。水とエタノールでは、110 の付近になります。これは、何を意味しますか。',
 r'Their liquids are more ordered than usual. Hydrogen bonds hold the molecules in preferred arrangements, so boiling releases them into disorder from a more organized start, and the entropy gained is larger.',
 r'これらの液体は、ふつうより秩序があります。水素結合が、分子を、決まった並び方に保っています。そのため、沸騰によって、より整った状態から無秩序へと解き放たれ、得られるエントロピーが大きくなります。',
 [p('t1','First point (°C)','1 点目（°C）',-20,195,1,90),p('t2','Second point (°C)','2 点目（°C）',-15,200,1,100),c('fluid','Liquid','液体',0,1,1,0,[['water','水'],['ethanol','エタノール']])])])
