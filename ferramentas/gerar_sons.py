"""Gera os sons do tema. Uso: python ferramentas/gerar_sons.py [pasta de saida]"""
import math,os,random,struct,wave,sys
sys.stdout.reconfigure(encoding='utf-8')
out=sys.argv[1] if len(sys.argv)>1 else os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','sons')
os.makedirs(out,exist_ok=True)
SR=44100; TAU=2*math.pi; random.seed(7)
# nota: (inicio s, freq, freq final, ataque s, queda s, ganho, pan -1..1, brilho 0..1)
def tone(L,R,t0,f0,f1,att,dec,g,pan=0,br=.15):
    n=len(L); a=int(t0*SR); ph=0; gl=g*math.sqrt((1-pan)/2); gr=g*math.sqrt((1+pan)/2)
    for i in range(a,n):
        t=(i-a)/SR; e=(1-math.cos(math.pi*min(1,t/att)))/2*math.exp(-max(0,t-att)/dec)
        if t>att and e<1e-4: break
        f=f1+(f0-f1)*math.exp(-t/.05) if f0!=f1 else f0
        ph+=TAU*f/SR
        s=math.sin(ph)+br*math.sin(2*ph)*math.exp(-t/(dec*.5))+br*.35*math.sin(3.01*ph)*math.exp(-t/(dec*.25))
        L[i]+=s*e*gl; R[i]+=s*e*gr
def air(L,R,t0,dur,g,c0,c1):
    a=int(t0*SR); n=int(dur*SR); l1=l2=r1=r2=0
    for i in range(n):
        if a+i>=len(L): break
        x=i/n; e=math.sin(math.pi*x)**2; k=1-math.exp(-TAU*(c0+(c1-c0)*x)/SR)
        l1+=k*(random.uniform(-1,1)-l1); l2+=k*(l1-l2); r1+=k*(random.uniform(-1,1)-r1); r2+=k*(r1-r2)
        L[a+i]+=l2*e*g; R[a+i]+=r2*e*g
T=lambda *a,**k:('t',a,k); A=lambda *a:('a',a,{})
# arquivo: (nome para mostrar, duracao, nivel rms50 dB, partes)
D={
'deck_ui_navigation':('Mover entre as capas',.16,-27,[T(0,520,440,.002,.022,1,br=.08),T(0,1320,1250,.001,.008,.22)]),
'deck_ui_tile_scroll':('Rolar as capas',.14,-29,[T(0,440,390,.002,.02,1,br=.06)]),
'deck_ui_bumper_end_02':('Chegar ao fim da lista',.22,-22,[T(0,190,130,.003,.04,1,br=.1)]),
'deck_ui_default_activation':('Selecionar',.32,-21.5,[T(0,587,587,.003,.05,.8),T(.035,880,880,.004,.075,.7)]),
'deck_ui_misc_10':('Toque secundário',.2,-26,[T(0,392,350,.003,.04,1,br=.08)]),
'deck_ui_into_game_detail':('Entrar na página do jogo',.75,-21.5,[A(0,.4,1.6,300,1800),T(.03,392,392,.02,.14,.7,pan=-.3),T(.1,587,587,.02,.17,.65),T(.17,880,880,.025,.2,.5,pan=.3)]),
'deck_ui_out_of_game_detail':('Sair da página do jogo',.6,-25,[A(0,.32,1.4,1500,280),T(.02,587,587,.015,.1,.6,pan=.25),T(.1,392,392,.02,.16,.7,pan=-.25)]),
'deck_ui_side_menu_fly_in':('Abrir o menu lateral',.5,-23,[A(0,.3,2.2,250,1300),T(.05,330,440,.03,.12,.6,br=.08)]),
'deck_ui_side_menu_fly_out':('Fechar o menu lateral',.45,-23,[A(0,.28,2.2,1200,240),T(.02,440,330,.02,.1,.6,br=.08)]),
'deck_ui_show_modal':('Abrir uma janela',.45,-23,[T(0,440,440,.01,.09,.7),T(.06,659,659,.012,.13,.6)]),
'deck_ui_hide_modal':('Fechar uma janela',.4,-26,[T(0,659,659,.01,.07,.6),T(.055,440,440,.012,.11,.7)]),
'deck_ui_tab_transition_01':('Trocar de aba',.24,-28,[T(0,660,740,.004,.035,1,br=.06)]),
'deck_ui_switch_toggle_on':('Ligar uma opção',.26,-26,[T(0,523,523,.002,.03,.8),T(.045,784,784,.003,.055,.8)]),
'deck_ui_switch_toggle_off':('Desligar uma opção',.26,-26,[T(0,784,784,.002,.03,.7),T(.045,523,523,.003,.055,.8)]),
'deck_ui_launch_game':('Iniciar um jogo',1.6,-21,[A(0,.7,1.3,250,1700),T(.02,196,196,.05,.5,.7,br=.1),T(.1,392,392,.05,.45,.5,pan=-.35),T(.19,587,587,.05,.45,.45,pan=.35),T(.28,784,784,.06,.5,.38),T(.37,1175,1175,.06,.4,.14)]),
}
# Tamanho em bytes do arquivo da Steam. Ao abrir, ela restaura os que tiverem outro tamanho,
# entao cada som termina com silencio ate completar (os originais tambem terminam assim)
TAM={
'deck_ui_navigation':144052,
'deck_ui_tile_scroll':169360,
'deck_ui_bumper_end_02':89720,
'deck_ui_default_activation':91304,
'deck_ui_misc_10':69880,
'deck_ui_into_game_detail':206352,
'deck_ui_out_of_game_detail':302116,
'deck_ui_side_menu_fly_in':293408,
'deck_ui_side_menu_fly_out':260832,
'deck_ui_show_modal':162736,
'deck_ui_hide_modal':226592,
'deck_ui_tab_transition_01':128108,
'deck_ui_switch_toggle_on':81916,
'deck_ui_switch_toggle_off':103508,
'deck_ui_launch_game':362148,
}
rep=[]
for k,(nome,dur,lvl,parts) in D.items():
    n=int(dur*SR); L=[0.]*n; R=[0.]*n
    for t,a,kw in parts: (tone if t=='t' else air)(L,R,*a,**kw)
    fo=int(.02*SR)
    for i in range(fo): g=i/fo; L[n-1-i]*=g; R[n-1-i]*=g
    w=int(.05*SR); rms=max(math.sqrt(sum(L[i]**2+R[i]**2 for i in range(j,min(n,j+w)))/(2*w)) for j in range(0,n,w))
    pk=max(max(map(abs,L)),max(map(abs,R))); g=min(10**(lvl/20)/rms,10**(-6/20)/pk)
    data=b''.join(struct.pack('<hh',round(L[i]*g*32767),round(R[i]*g*32767)) for i in range(n))
    falta=TAM[k]-44-len(data); assert falta>=0 and falta%4==0,k
    data+=bytes(falta)
    p=os.path.join(out,k+'.wav')
    with wave.open(p,'wb') as f: f.setnchannels(2); f.setsampwidth(2); f.setframerate(SR); f.writeframes(data)
    rep.append(f'{k:32}{dur:.2f}s pico {20*math.log10(pk*g):.1f} rms50 {20*math.log10(rms*g):.1f}')
print('\n'.join(rep))
