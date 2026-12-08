/* LZN FILMS — LINKS DE CHECKOUT DA HOTMART (um por produto)
   O ?sck=site_lzn_... no fim de cada link marca na Hotmart que a venda veio do site.
   Cole o link de pagamento de cada produto entre as aspas.
   Enquanto um campo estiver vazio, o botão daquele produto abre o WhatsApp com mensagem pronta.

   color_system          = 01 · LZN COLOR SYSTEM (ID 9148120 · R$ 2.500 ou 12x de R$ 258,56)
   color_system_parcelas = texto extra de parcelamento abaixo do preço (vazio = não mostra;
                           o 12x já aparece em destaque na página)
   powergrades           = 02 · LZN POWERGRADE COLLECTION (ID 9148162 · R$ 599, 12x de cerca de R$ 61,95)
   luts                  = 03 · LZN LUT COLLECTION (ID 9148163 · R$ 197 ou 12x de R$ 20,37)
   breakdown             = 04 · LZN CREATIVE PROCESS (ID 9148166 · R$ 197, curso de 1 hora sobre um projeto)
                           os três projetos usam o mesmo checkout */
window.LZN_CURSOS = {
  color_system: 'https://pay.hotmart.com/I108792752S?sck=site_lzn_color-system',
  color_system_parcelas: '',
  powergrades: 'https://pay.hotmart.com/R108792801N?sck=site_lzn_powergrades',
  luts: 'https://pay.hotmart.com/N108792803U?sck=site_lzn_luts',
  breakdown: {
    chevrolet: 'https://pay.hotmart.com/L108792806M?sck=site_lzn_creative-process',
    fiat: 'https://pay.hotmart.com/L108792806M?sck=site_lzn_creative-process',
    ktm: 'https://pay.hotmart.com/L108792806M?sck=site_lzn_creative-process'
  }
};
