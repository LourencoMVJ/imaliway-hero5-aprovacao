// ============================================================
// IMaliWay API Reference — script.js v2.1 (estático)
// Interage com o HTML estático: traduções, scroll spy, sandbox, etc.
// ============================================================

(function () {
  'use strict';

  // ─── CONFIG
  const BASE_URL = 'https://paytek-africa.net:11901/api/partners/imaliway/v2';

  // ─── STATE
  let currentLang = localStorage.getItem('imaliway-lang') || 'pt';
  let currentEnv  = 'sandbox';

  // ══════════════════════════════════════════════════════════
  // i18n (mantido para traduções e para o sandbox)
  // ══════════════════════════════════════════════════════════
  const T = {
    pt: {
      api_ref: 'Referência da API',
      get_keys: 'Obter Chaves API',
      intro_keys_t: 'Precisa de credenciais para começar?',
      intro_keys_d: 'O api_key e a publicKey são fornecidos pela Paytek após o registo como parceiro.',
      intro_keys_btn: 'Pedir acesso',
      lbl_base_url: 'URL BASE',
      lbl_req_headers: 'HEADERS',
      search_ph: 'Pesquisar endpoints…',
      copy: 'Copiar',
      copied: 'Copiado!',
      send: 'Enviar Pedido',
      sending: 'Enviando…',
      resp_ph: 'Envie um pedido para ver a resposta aqui.',
      sandbox_badge: 'Sandbox',
      live_badge: 'Live',
      required: 'obrigatório',
      optional: 'opcional',
      fixed: 'fixo',
      params: 'Parâmetros',
      response: 'Resposta',
      example: 'Exemplo',
      endpoint_label: 'Endpoint',
      try_it: 'Experimentar',
      err_token: 'Token de autenticação é obrigatório',
      err_client: 'X-Client-ID é obrigatório',
      err_required: 'Campo obrigatório',
      err_txn12: 'partner_transaction_id deve ter exatamente 12 caracteres',
      err_amount: 'amount deve ser maior que 10 MT',
      overview_tag: 'Visão Geral',
      security_tag: 'Segurança',
      reference_tag: 'Referência',
      payment_tag: 'Pagamentos',
      transfer_tag: 'Transferências',
      webhook_tag: 'Webhooks',
      devtools_tag: 'Ferramentas de Dev',
      lbl_intro: 'Introdução',
      lbl_auth: 'Autenticação',
      lbl_codes: 'Códigos de Resposta',
      lbl_payments: 'Pagamentos',
      lbl_transfers: 'Transferências',
      lbl_webhooks: 'Webhooks',
      lbl_sandbox: 'API Sandbox',
      push: 'Push Payment',
      link: 'Pay-By-Link',
      qrcode: 'QR Code',
      status: 'Verificar Estado',
      refresh: 'Atualizar QR',
      b2c_check: 'Verificação B2C',
      b2c: 'Transferência B2C',
      webhooks: 'Visão Geral',
      'webhook-security': 'Segurança',
      sandbox: 'Sandbox',
      // extras para alguns textos estáticos
      bearer_token: 'Bearer Token',
      value: 'Valor',
      success: 'Sucesso',
      errors: 'Erros',
      // descrições dos códigos de erro
      err_400: 'partner_transaction_id com menos de 12 caracteres',
      err_401: 'Pagamento não aceite / transação expirada',
      err_402: 'Valor inválido (negativo ou zero)',
      err_404: 'Cliente/loja/conta inválida',
      err_405: 'Método não permitido',
      err_406: 'partner_transaction_id já em uso',
      err_407: 'Saldo insuficiente',
      err_408: 'Conta/loja bloqueada',
      err_409: 'Valor não disponível',
      err_422: 'Pedido mal formatado',
      err_500: 'Token inválido',
      err_501: 'Limite KYC do cliente atingido',
      err_502: 'Limite KYC da loja atingido',
      // webhooks
      webhooks_title: 'Webhooks — Visão Geral',
      webhook_sec_title: 'Segurança dos Webhooks',
      // etc...
      // ── i18n: doc.html content (auto-added) ──
      page_title: "IMaliWay — API Reference",
      lbl_doc_title: "API Documentação",
      intro_desc: "A API IMaliWay é organizada em torno de REST. Aceita corpos de pedido em JSON, devolve respostas em JSON e utiliza códigos de resposta HTTP padrão. Integre pagamentos M-Pesa, e-Mola, mKesh e iMali na sua aplicação em minutos.",
      methods_available: "Métodos de Pagamento Disponíveis",
      payment_flows: "Fluxos de Pagamento",
      flow_push: "Cria uma transação e envia notificação push ao cliente para confirmar.",
      flow_link: "Gera link e envia SMS. Cliente escolhe método ao clicar.",
      flow_qr: "Gera QR Code dinâmico para pagamento com conta iMali.",
      auth_title: "Autenticação",
      auth_desc: "A IMaliWay utiliza encriptação RSA-ES-PKCS1 para gerar uma chave privada a partir do api_key e publicKey fornecidos pela Paytek. Este token deve ser enviado em cada pedido.",
      auth_step1_title: "Receber credenciais da Paytek",
      auth_step1_desc: "Após registo como parceiro, a Paytek fornece api_key e publicKey para o ambiente Sandbox.",
      auth_step2_title: "Gerar a privateKey",
      auth_step2_desc: "Encripte o api_key com RSA-ES-PKCS1 usando a publicKey para obter a privateKey.",
      auth_step3_title: "Incluir em cada pedido",
      auth_step3_desc: "Envie Authorization: Bearer {privateKey} e X-Client-ID em todos os headers.",
      auth_warn: "Nunca exponha a privateKey em código do lado do cliente. Gere-a sempre no servidor.",
      auth_headers_title: "Headers obrigatórios em todos os pedidos",
      codes_title: "Códigos de Resposta",
      codes_desc: "A API usa códigos no estilo HTTP para indicar sucesso ou falha.",
      param: "Parâmetro",
      type: "Tipo",
      status_label: "Estado",
      desc_label: "Descrição",
      push_desc: "Cria uma transação de pagamento Push (C2B) para qualquer método disponível no gateway: M-Pesa, e-Mola, mKesh ou conta digital iMali. O cliente recebe uma notificação push no seu telemóvel para confirmar o pagamento.",
      push_param1: "Número de telefone da carteira (M-Pesa: 84xxxxxxx) ou conta iMali (9 dígitos)",
      push_param2: "Valor a pagar. Mínimo 10 MT. Ex: 1000.00",
      push_param3: "Número da conta iMali da loja (conta STORE, 9 dígitos)",
      push_param4: "ID único da transação gerado pelo parceiro. Exatamente 12 caracteres alfanuméricos. Ex: MPS25KLHLIKA",
      push_param5: "Método de pagamento em minúsculas",
      push_param6: "Fixo: \"push\"",
      push_param7: "Fixo: \"C2B\"",
      push_param8: "Data/hora de expiração. Formato: Y-m-d H:i:s. Padrão: 2 minutos",
      link_desc: "Gera um link de pagamento e envia via SMS para o cliente. O link redireciona para a página web do gateway, onde o cliente escolhe o método de pagamento. Suporta tipos DIRECT, RECURRING e DONATION.",
      link_param1: "Título do link de pagamento",
      link_param2: "Descrição breve do link",
      link_param3: "Valor a pagar",
      link_param4: "Tipo de link",
      link_param5: "Número da conta STORE iMali",
      link_param6: "ID personalizado do link (deve ser único)",
      link_param7: "Número de telefone para enviar o link via SMS",
      link_param8: "ID único da transação. Exatamente 12 caracteres",
      link_param9: "Fixo: \"imali\"",
      link_param10: "Fixo: \"link\"",
      link_param11: "Fixo: \"C2B\"",
      link_param12: "Data/hora de expiração. Formato: Y-m-d H:i:s",
      link_param13: "URL da imagem associada ao link",
      link_param14: "Frequência de pagamento (apenas RECURRING)",
      qrcode_desc: "Gera um QR Code dinâmico para pagamento com conta iMali. DYNAMIC_TERMINAL: valor variável, validade de 2 minutos (sem título/descrição). DYNAMIC_TICKET: valor fixo, expiração e título/descrição obrigatórios, sem refresh.",
      qr_param1: "Número da conta STORE iMali",
      qr_param2: "Valor a pagar",
      qr_param3: "ID único da transação. Exatamente 12 caracteres",
      qr_param4: "Fixo: \"imali\"",
      qr_param5: "Fixo: \"qrcode\"",
      qr_param6: "DYNAMIC_TERMINAL: valor variável, 2 min. DYNAMIC_TICKET: valor fixo, requer expiração/título/descrição",
      qr_param7: "Fixo: \"C2B\"",
      qr_param8: "Título (obrigatório para DYNAMIC_TICKET)",
      qr_param9: "Descrição (obrigatório para DYNAMIC_TICKET)",
      qr_param10: "Data/hora de expiração (obrigatório para DYNAMIC_TICKET)",
      status_desc: "Verifica o estado de uma transação gerada via Push, Link ou QR Code. Para Push/Link usar partner_transaction_id. Para QR Code usar qrcode_token. Retorna PENDING, SUCCESS, FAILED ou EXPIRED.",
      status_param1: "Tipo de pagamento",
      status_param2: "ID da transação (para push e link)",
      status_param3: "Token do QR Code (apenas para qrcode)",
      refresh_desc: "Atualiza a validade de um QR Code DYNAMIC_TERMINAL expirado. Estende a validade por mais 2 minutos e altera o status para PENDING. Não disponível para DYNAMIC_TICKET.",
      refresh_param1: "Token do QR Code obtido na criação",
      b2c_check_desc: "Verifica as taxas que serão cobradas numa transferência B2C antes de a executar. Retorna fee, total e nome mascarado do destinatário. No ambiente Sandbox, masked_name retorna \"Indisponível\".",
      b2cc_param1: "Número de telefone ou conta iMali do destinatário",
      b2cc_param2: "Valor a transferir (decimal, ex: 100.00)",
      b2cc_param3: "Número da conta BUSINESS (não Store) de onde sai o dinheiro",
      b2cc_param4: "ID único da transação. Exatamente 12 caracteres",
      b2cc_param5: "Método de pagamento em minúsculas",
      b2cc_param6: "Fixo: \"B2C\"",
      b2c_desc: "Executa uma transferência B2C (Business-to-Customer). Utiliza os mesmos parâmetros do método B2C Check. A conta store_account_number deve ser a conta BUSINESS (não Store).",
      b2c_param1: "Número de telefone ou conta iMali do destinatário",
      b2c_param2: "Valor a transferir (decimal, ex: 100.00)",
      b2c_param3: "Número da conta BUSINESS (não Store)",
      b2c_param4: "ID único da transação. Exatamente 12 caracteres",
      b2c_param5: "Método de pagamento em minúsculas",
      b2c_param6: "Fixo: \"B2C\"",
      webhooks_desc: "Webhooks permitem que o sistema notifique automaticamente a sua aplicação sempre que ocorrer um evento importante, como a confirmação de um pagamento. Elimina a necessidade de polling constante.",
      webhooks_alert: "A adesão ao webhook é feita automaticamente no acto da parceria. O parceiro deve fornecer uma <strong>callback_url</strong> e receberá uma <strong>webhook_secret</strong> para validação.",
      webhooks_events: "Eventos Disponíveis",
      webhooks_event1: "Pagamento criado, aguarda conclusão",
      webhooks_event2: "Pagamento concluído com sucesso",
      webhooks_event3: "Pagamento falhou",
      webhooks_flow_title: "Fluxo do Webhook",
      webhooks_flow1: "Cliente inicia transação no sistema do parceiro",
      webhooks_flow2: "iMali Gateway processa a transação e atualiza o estado",
      webhooks_flow3: "Gateway envia requisição HTTP POST para a callback_url configurada",
      webhooks_flow4: "Sistema do parceiro valida assinatura e processa a notificação",
      webhooks_payload_title: "Estrutura do Payload",
      webhooks_retry: "<strong>Retentativas:</strong> Se o endpoint não responder com HTTP 2xx, o webhook será reenviado automaticamente — até 10 tentativas em 72h com intervalo progressivo.",
      webhook_sec_desc: "Valide cada webhook recebido usando a assinatura HMAC-SHA256 no cabeçalho X-Webhook-Signature para garantir autenticidade e proteção anti-replay.",
      webhook_sec_warn: "Rejeite sempre webhooks com timestamp superior a 5 minutos para prevenir ataques de repetição.",
      webhook_sec_process: "Processo de Validação",
      webhook_sec_step1_title: "Ler dados do header",
      webhook_sec_step1_desc: "Obter X-Webhook-Timestamp e X-Webhook-Signature do header.",
      webhook_sec_step2_title: "Construir string assinada",
      webhook_sec_step2_desc: "Concatenar: timestamp + \".\" + payload_bruto",
      webhook_sec_step3_title: "Gerar assinatura esperada",
      webhook_sec_step3_desc: "HMAC-SHA256(signed_string, webhook_secret)",
      webhook_sec_step4_title: "Comparar e validar tempo",
      webhook_sec_step4_desc: "Usar hash_equals() para comparação. Validar que timestamp ≤ 5 minutos.",
      sandbox_desc: "Teste os endpoints directamente no browser. Nenhum dinheiro real é movimentado. As respostas são simuladas para desenvolvimento.",
      sandbox_alert: "Para obter credenciais de Sandbox, contacte <strong>info@paytekafrica.com</strong>.",
      footer_desc: "Gateway de pagamentos da Paytek.<br>Regulado pelo Banco de Moçambique.",
      footer_legal_h: "LEGAL",
      footer_legal1: "Termos e Condições",
      footer_legal2: "Política de Privacidade",
      footer_legal3: "Política de Segurança de Informação",
      footer_contact_h: "CONTACTE-NOS",
      footer_address: "Av. Agostinho Neto, No. 1862, 1º Andar,<br>Porta 8, Maputo",
      footer_phone: "Telefone: (+258) 84 600 2000",
      footer_copy: "© 2025 IMALI WAY · PAYTEK TECNOLOGIAS E SERVIÇOS DE PAGAMENTOS, LDA.",
      footer_reg: "Serviço Financeiro Regulado pelo Banco de Moçambique",
    },
    en: {
      api_ref: 'API Reference',
      get_keys: 'Get API Keys',
      intro_keys_t: 'Need credentials to get started?',
      intro_keys_d: 'Paytek provides the api_key and publicKey after you register as a partner.',
      intro_keys_btn: 'Request access',
      lbl_base_url: 'BASE URL',
      lbl_req_headers: 'HEADERS',
      search_ph: 'Search endpoints…',
      copy: 'Copy',
      copied: 'Copied!',
      send: 'Send Request',
      sending: 'Sending…',
      resp_ph: 'Send a request to see the response here.',
      sandbox_badge: 'Sandbox',
      live_badge: 'Live',
      required: 'required',
      optional: 'optional',
      fixed: 'fixed',
      params: 'Parameters',
      response: 'Response',
      example: 'Example',
      endpoint_label: 'Endpoint',
      try_it: 'Try it',
      err_token: 'Authentication token is required',
      err_client: 'X-Client-ID is required',
      err_required: 'Required field',
      err_txn12: 'partner_transaction_id must be exactly 12 characters',
      err_amount: 'amount must be greater than 10 MT',
      overview_tag: 'Overview',
      security_tag: 'Security',
      reference_tag: 'Reference',
      payment_tag: 'Payments',
      transfer_tag: 'Transfers',
      webhook_tag: 'Webhooks',
      devtools_tag: 'Dev Tools',
      lbl_intro: 'Introduction',
      lbl_auth: 'Authentication',
      lbl_codes: 'Response Codes',
      lbl_payments: 'Payments',
      lbl_transfers: 'Transfers',
      lbl_webhooks: 'Webhooks',
      lbl_sandbox: 'API Sandbox',
      push: 'Push Payment',
      link: 'Pay-By-Link',
      qrcode: 'QR Code',
      status: 'Check Status',
      refresh: 'QR Refresh',
      b2c_check: 'B2C Check',
      b2c: 'B2C Transfer',
      webhooks: 'Overview',
      'webhook-security': 'Security',
      sandbox: 'Sandbox',
      bearer_token: 'Bearer Token',
      value: 'Value',
      success: 'Success',
      errors: 'Errors',
      err_400: 'partner_transaction_id less than 12 characters',
      err_401: 'Payment not accepted / transaction expired',
      err_402: 'Invalid amount (negative or zero)',
      err_404: 'Invalid customer/store/account',
      err_405: 'Method not allowed',
      err_406: 'partner_transaction_id already in use',
      err_407: 'Insufficient funds',
      err_408: 'Account/store blocked',
      err_409: 'Amount not available',
      err_422: 'Badly formatted request',
      err_500: 'Invalid token',
      err_501: 'Customer KYC limit reached',
      err_502: 'Store KYC limit reached',
      webhooks_title: 'Webhooks — Overview',
      webhook_sec_title: 'Webhook Security',
      // ── i18n: doc.html content (auto-added) ──
      page_title: "IMaliWay — API Reference",
      lbl_doc_title: "API Documentation",
      intro_desc: "The IMaliWay API is built around REST. It accepts JSON request bodies, returns JSON responses and uses standard HTTP response codes. Integrate M-Pesa, e-Mola, mKesh and iMali payments into your application in minutes.",
      methods_available: "Available Payment Methods",
      payment_flows: "Payment Flows",
      flow_push: "Creates a transaction and sends a push notification to the customer to confirm.",
      flow_link: "Generates a link and sends an SMS. The customer chooses the method when they click it.",
      flow_qr: "Generates a dynamic QR Code for payment with an iMali account.",
      auth_title: "Authentication",
      auth_desc: "IMaliWay uses RSA-ES-PKCS1 encryption to generate a private key from the api_key and publicKey provided by Paytek. This token must be sent with every request.",
      auth_step1_title: "Receive credentials from Paytek",
      auth_step1_desc: "After registering as a partner, Paytek provides an api_key and publicKey for the Sandbox environment.",
      auth_step2_title: "Generate the privateKey",
      auth_step2_desc: "Encrypt the api_key with RSA-ES-PKCS1 using the publicKey to obtain the privateKey.",
      auth_step3_title: "Include it in every request",
      auth_step3_desc: "Send Authorization: Bearer {privateKey} and X-Client-ID in every header.",
      auth_warn: "Never expose the privateKey in client-side code. Always generate it on the server.",
      auth_headers_title: "Headers required on every request",
      codes_title: "Response Codes",
      codes_desc: "The API uses HTTP-style codes to indicate success or failure.",
      param: "Parameter",
      type: "Type",
      status_label: "Status",
      desc_label: "Description",
      push_desc: "Creates a Push (C2B) payment transaction for any method available on the gateway: M-Pesa, e-Mola, mKesh or a digital iMali account. The customer receives a push notification on their phone to confirm the payment.",
      push_param1: "Wallet phone number (M-Pesa: 84xxxxxxx) or iMali account number (9 digits)",
      push_param2: "Amount to pay. Minimum 10 MT. E.g.: 1000.00",
      push_param3: "Store's iMali account number (STORE account, 9 digits)",
      push_param4: "Unique transaction ID generated by the partner. Exactly 12 alphanumeric characters. E.g.: MPS25KLHLIKA",
      push_param5: "Payment method in lowercase",
      push_param6: "Fixed: \"push\"",
      push_param7: "Fixed: \"C2B\"",
      push_param8: "Expiry date/time. Format: Y-m-d H:i:s. Default: 2 minutes",
      link_desc: "Generates a payment link and sends it via SMS to the customer. The link redirects to the gateway's web page, where the customer chooses the payment method. Supports DIRECT, RECURRING and DONATION types.",
      link_param1: "Payment link title",
      link_param2: "Brief link description",
      link_param3: "Amount to pay",
      link_param4: "Link type",
      link_param5: "iMali STORE account number",
      link_param6: "Custom link ID (must be unique)",
      link_param7: "Phone number to send the link via SMS",
      link_param8: "Unique transaction ID. Exactly 12 characters",
      link_param9: "Fixed: \"imali\"",
      link_param10: "Fixed: \"link\"",
      link_param11: "Fixed: \"C2B\"",
      link_param12: "Expiry date/time. Format: Y-m-d H:i:s",
      link_param13: "URL of the image associated with the link",
      link_param14: "Payment frequency (RECURRING only)",
      qrcode_desc: "Generates a dynamic QR Code for payment with an iMali account. DYNAMIC_TERMINAL: variable amount, valid for 2 minutes (no title/description). DYNAMIC_TICKET: fixed amount, expiry and title/description required, no refresh.",
      qr_param1: "iMali STORE account number",
      qr_param2: "Amount to pay",
      qr_param3: "Unique transaction ID. Exactly 12 characters",
      qr_param4: "Fixed: \"imali\"",
      qr_param5: "Fixed: \"qrcode\"",
      qr_param6: "DYNAMIC_TERMINAL: variable amount, 2 min. DYNAMIC_TICKET: fixed amount, requires expiry/title/description",
      qr_param7: "Fixed: \"C2B\"",
      qr_param8: "Title (required for DYNAMIC_TICKET)",
      qr_param9: "Description (required for DYNAMIC_TICKET)",
      qr_param10: "Expiry date/time (required for DYNAMIC_TICKET)",
      status_desc: "Checks the status of a transaction generated via Push, Link or QR Code. For Push/Link use partner_transaction_id. For QR Code use qrcode_token. Returns PENDING, SUCCESS, FAILED or EXPIRED.",
      status_param1: "Payment type",
      status_param2: "Transaction ID (for push and link)",
      status_param3: "QR Code token (qrcode only)",
      refresh_desc: "Refreshes the validity of an expired DYNAMIC_TERMINAL QR Code. Extends validity by another 2 minutes and changes the status to PENDING. Not available for DYNAMIC_TICKET.",
      refresh_param1: "QR Code token obtained at creation",
      b2c_check_desc: "Checks the fees that will be charged on a B2C transfer before executing it. Returns the fee, total and the recipient's masked name. In the Sandbox environment, masked_name returns \"Unavailable\".",
      b2cc_param1: "Recipient's phone number or iMali account",
      b2cc_param2: "Amount to transfer (decimal, e.g.: 100.00)",
      b2cc_param3: "BUSINESS account number (not Store) the money is sent from",
      b2cc_param4: "Unique transaction ID. Exactly 12 characters",
      b2cc_param5: "Payment method in lowercase",
      b2cc_param6: "Fixed: \"B2C\"",
      b2c_desc: "Executes a B2C (Business-to-Customer) transfer. Uses the same parameters as the B2C Check method. The store_account_number must be the BUSINESS account (not Store).",
      b2c_param1: "Recipient's phone number or iMali account",
      b2c_param2: "Amount to transfer (decimal, e.g.: 100.00)",
      b2c_param3: "BUSINESS account number (not Store)",
      b2c_param4: "Unique transaction ID. Exactly 12 characters",
      b2c_param5: "Payment method in lowercase",
      b2c_param6: "Fixed: \"B2C\"",
      webhooks_desc: "Webhooks let the system automatically notify your application whenever an important event occurs, such as a payment confirmation. This removes the need for constant polling.",
      webhooks_alert: "Webhook enrolment happens automatically when the partnership is set up. The partner must provide a <strong>callback_url</strong> and will receive a <strong>webhook_secret</strong> for validation.",
      webhooks_events: "Available Events",
      webhooks_event1: "Payment created, awaiting completion",
      webhooks_event2: "Payment completed successfully",
      webhooks_event3: "Payment failed",
      webhooks_flow_title: "Webhook Flow",
      webhooks_flow1: "Customer starts a transaction in the partner's system",
      webhooks_flow2: "iMali Gateway processes the transaction and updates the status",
      webhooks_flow3: "Gateway sends an HTTP POST request to the configured callback_url",
      webhooks_flow4: "Partner's system validates the signature and processes the notification",
      webhooks_payload_title: "Payload Structure",
      webhooks_retry: "<strong>Retries:</strong> If the endpoint doesn't respond with HTTP 2xx, the webhook is automatically resent — up to 10 attempts over 72h with a progressive interval.",
      webhook_sec_desc: "Validate every incoming webhook using the HMAC-SHA256 signature in the X-Webhook-Signature header to guarantee authenticity and anti-replay protection.",
      webhook_sec_warn: "Always reject webhooks with a timestamp older than 5 minutes to prevent replay attacks.",
      webhook_sec_process: "Validation Process",
      webhook_sec_step1_title: "Read header data",
      webhook_sec_step1_desc: "Get X-Webhook-Timestamp and X-Webhook-Signature from the header.",
      webhook_sec_step2_title: "Build the signed string",
      webhook_sec_step2_desc: "Concatenate: timestamp + \".\" + raw_payload",
      webhook_sec_step3_title: "Generate the expected signature",
      webhook_sec_step3_desc: "HMAC-SHA256(signed_string, webhook_secret)",
      webhook_sec_step4_title: "Compare and validate timing",
      webhook_sec_step4_desc: "Use hash_equals() for comparison. Validate that timestamp ≤ 5 minutes.",
      sandbox_desc: "Test the endpoints directly in your browser. No real money is moved. Responses are simulated for development.",
      sandbox_alert: "To get Sandbox credentials, contact <strong>info@paytekafrica.com</strong>.",
      footer_desc: "Paytek's payment gateway.<br>Regulated by the Bank of Mozambique.",
      footer_legal_h: "LEGAL",
      footer_legal1: "Terms and Conditions",
      footer_legal2: "Privacy Policy",
      footer_legal3: "Information Security Policy",
      footer_contact_h: "CONTACT US",
      footer_address: "Av. Agostinho Neto, No. 1862, 1st Floor,<br>Door 8, Maputo",
      footer_phone: "Phone: (+258) 84 600 2000",
      footer_copy: "© 2025 IMALI WAY · PAYTEK TECNOLOGIAS E SERVIÇOS DE PAGAMENTOS, LDA.",
      footer_reg: "Financial service regulated by the Bank of Mozambique",
    }
  };

  function t(key) { return T[currentLang][key] || key; }

  // ══════════════════════════════════════════════════════════
  // ENDPOINTS (apenas para o sandbox)
  // ══════════════════════════════════════════════════════════
  const ENDPOINTS = {
    push: {
      method: 'POST',
      path: '/payments',
      titleKey: 'push',
      params: [
        { name: 'client_account_number', type: 'string',  kind: 'required', descPt: 'Número de telefone da carteira (M-Pesa: 84xxxxxxx) ou conta iMali (9 dígitos)', descEn: 'Mobile wallet number (M-Pesa: 84xxxxxxx) or iMali account number (9 digits)' },
        { name: 'amount',                type: 'decimal', kind: 'required', descPt: 'Valor a pagar. Mínimo 10 MT. Ex: 1000.00', descEn: 'Amount to pay. Minimum 10 MT. Ex: 1000.00' },
        { name: 'store_account_number',  type: 'string',  kind: 'required', descPt: 'Número da conta iMali da loja (conta STORE, 9 dígitos)', descEn: 'iMali store account number (STORE account, 9 digits)' },
        { name: 'partner_transaction_id',type: 'string',  kind: 'required', descPt: 'ID único da transação. Exatamente 12 caracteres', descEn: 'Unique transaction ID. Exactly 12 characters' },
        { name: 'payment_method',        type: 'enum',    kind: 'required', values: ['mpesa','emola','mkesh','imali'], descPt: 'Método de pagamento em minúsculas', descEn: 'Payment method in lowercase' },
        { name: 'payment_type',          type: 'enum',    kind: 'fixed',    values: ['push'] },
        { name: 'transaction_type',      type: 'enum',    kind: 'fixed',    values: ['C2B'] },
        { name: 'expiration_datetime',   type: 'string',  kind: 'optional', descPt: 'Data/hora de expiração. Padrão: 2 minutos', descEn: 'Expiry datetime. Default: 2 minutes' },
      ],
      example: { client_account_number: '842592349', amount: '1000.00', store_account_number: '290000001', partner_transaction_id: 'MPS25KLHLIKA', payment_method: 'mpesa', payment_type: 'push', transaction_type: 'C2B' },
      mockResponse: (b) => ({ data: { transaction_id: 'MPS' + rid(9), partner_transaction_id: b.partner_transaction_id || '', amount: b.amount, expiration_datetime: fd(2), status: 'PENDING' } }),
    },
    link: {
      method: 'POST',
      path: '/payments',
      titleKey: 'link',
      params: [
        { name: 'title',                 type: 'string',  kind: 'required', descPt: 'Título do link de pagamento', descEn: 'Payment link title' },
        { name: 'short_description',     type: 'string',  kind: 'required', descPt: 'Descrição breve do link', descEn: 'Brief link description' },
        { name: 'amount',                type: 'decimal', kind: 'required', descPt: 'Valor a pagar', descEn: 'Amount to pay' },
        { name: 'type',                  type: 'enum',    kind: 'required', values: ['DIRECT','RECURRING','DONATION'], descPt: 'Tipo de link', descEn: 'Link type' },
        { name: 'store_account_number',  type: 'string',  kind: 'required', descPt: 'Conta STORE iMali', descEn: 'iMali STORE account number' },
        { name: 'customer_link_id',      type: 'string',  kind: 'required', descPt: 'ID personalizado do link (deve ser único)', descEn: 'Custom link ID (must be unique)' },
        { name: 'send_to_phone',         type: 'string',  kind: 'required', descPt: 'Número de telefone para SMS', descEn: 'Phone number for SMS' },
        { name: 'partner_transaction_id',type: 'string',  kind: 'required', descPt: 'ID único da transação. Exatamente 12 caracteres', descEn: 'Unique transaction ID. Exactly 12 characters' },
        { name: 'payment_method',        type: 'enum',    kind: 'fixed',    values: ['imali'] },
        { name: 'payment_type',          type: 'enum',    kind: 'fixed',    values: ['link'] },
        { name: 'transaction_type',      type: 'enum',    kind: 'fixed',    values: ['C2B'] },
        { name: 'expiration_datetime',   type: 'string',  kind: 'optional', descPt: 'Data/hora de expiração', descEn: 'Expiry datetime' },
        { name: 'thumbnail_image',       type: 'string',  kind: 'optional', descPt: 'URL da imagem', descEn: 'Image URL' },
        { name: 'payment_frequence',     type: 'enum',    kind: 'optional', values: ['DAILY','WEEKLY','MONTHLY','YEARLY'], descPt: 'Frequência (apenas RECURRING)', descEn: 'Frequency (RECURRING only)' },
      ],
      example: { title: 'Pagamento de Serviços', short_description: 'PAY BY LINK', amount: '500.00', type: 'DIRECT', store_account_number: '290000001', customer_link_id: 'LINK_PARTNER_001', send_to_phone: '846002000', partner_transaction_id: 'SJM5LYOVU5GJ', payment_method: 'imali', payment_type: 'link', transaction_type: 'C2B' },
      mockResponse: (b) => ({ data: { link_id: rid(12), customer_link_id: `https://pay.imali.co.mz/l/${b.customer_link_id || rid(8)}`, partner_transaction_id: b.partner_transaction_id, send_to_phone: b.send_to_phone, title: b.title, amount: b.amount, imali_fee: +(parseFloat(b.amount) * 0.01).toFixed(2), amount_to_credit: +(parseFloat(b.amount) * 0.99).toFixed(2), short_description: b.short_description, type: b.type, status: 'PENDING', store_id: 290, business_account_id: 122, expiration_datetime: fd(1440), created_at: now(), updated_at: now(), id: 47 } }),
    },
    qrcode: {
      method: 'POST',
      path: '/payments',
      titleKey: 'qrcode',
      params: [
        { name: 'store_account_number',  type: 'string',  kind: 'required', descPt: 'Conta STORE iMali', descEn: 'iMali STORE account number' },
        { name: 'amount',                type: 'decimal', kind: 'required', descPt: 'Valor a pagar', descEn: 'Amount to pay' },
        { name: 'partner_transaction_id',type: 'string',  kind: 'required', descPt: 'ID único da transação. 12 caracteres', descEn: 'Unique transaction ID. 12 characters' },
        { name: 'payment_method',        type: 'enum',    kind: 'fixed',    values: ['imali'] },
        { name: 'payment_type',          type: 'enum',    kind: 'fixed',    values: ['qrcode'] },
        { name: 'qrcode_type',           type: 'enum',    kind: 'required', values: ['DYNAMIC_TERMINAL','DYNAMIC_TICKET'] },
        { name: 'transaction_type',      type: 'enum',    kind: 'fixed',    values: ['C2B'] },
        { name: 'title',                 type: 'string',  kind: 'optional', descPt: 'Título (obrigatório para DYNAMIC_TICKET)', descEn: 'Title (required for DYNAMIC_TICKET)' },
        { name: 'description',           type: 'string',  kind: 'optional', descPt: 'Descrição (obrigatório para DYNAMIC_TICKET)', descEn: 'Description (required for DYNAMIC_TICKET)' },
        { name: 'expiration_datetime',   type: 'string',  kind: 'optional', descPt: 'Expiração (obrigatório para DYNAMIC_TICKET)', descEn: 'Expiry (required for DYNAMIC_TICKET)' },
      ],
      example: { store_account_number: '290000001', amount: '400.00', partner_transaction_id: 'FJNGMQWLXCP3', payment_method: 'imali', payment_type: 'qrcode', qrcode_type: 'DYNAMIC_TERMINAL', transaction_type: 'C2B' },
      mockResponse: (b) => {
        const isTerminal = b.qrcode_type === 'DYNAMIC_TERMINAL';
        return { data: { qrcode_id: crypto.randomUUID ? crypto.randomUUID() : rid(36), partner_transaction_id: b.partner_transaction_id, expiration_datetime: isTerminal ? fd(2) : (b.expiration_datetime || fd(1440)), amount: b.amount, qrcode_type: b.qrcode_type || 'DYNAMIC_TERMINAL', status: 'PENDING' }, qrcode_token: randomToken(), qrcode_image: 'data:image/png;base64,...' };
      },
    },
    status: {
      method: 'GET',
      path: '/payments/status',
      titleKey: 'status',
      params: [
        { name: 'payment_type',          type: 'enum',   kind: 'required', values: ['push','link','qrcode'] },
        { name: 'partner_transaction_id',type: 'string', kind: 'optional', descPt: 'ID da transação (push/link)', descEn: 'Transaction ID (push/link)' },
        { name: 'qrcode_token',          type: 'string', kind: 'optional', descPt: 'Token QR Code', descEn: 'QR Code token' },
      ],
      example: { partner_transaction_id: 'MPS25KLHLIKA', payment_type: 'push' },
      mockResponse: () => {
        const s = ['PENDING','SUCCESS','FAILED','EXPIRED'][Math.floor(Math.random() * 4)];
        return { data: { status: s, left_time: s === 'PENDING' ? '1:45' : s === 'SUCCESS' ? '0:22' : '0' } };
      },
    },
    refresh: {
      method: 'POST',
      path: '/payments/qrcode/refresh',
      titleKey: 'refresh',
      params: [
        { name: 'qrcode_token', type: 'string', kind: 'required', descPt: 'Token do QR Code', descEn: 'QR Code token' },
      ],
      example: { qrcode_token: 'a7c6a:fcc8ee9ceb82cb28...a37d0c8f9dfbf495ce05ff' },
      mockResponse: () => ({ data: { qrcode_id: crypto.randomUUID ? crypto.randomUUID() : rid(36), partner_transaction_id: rid(12), expiration_datetime: fd(2), amount: '400.00', qrcode_type: 'DYNAMIC_TERMINAL', status: 'PENDING' }, qrcode_token: randomToken(), qrcode_image: '...' }),
    },
    b2c_check: {
      method: 'POST',
      path: '/payments/check',
      titleKey: 'b2c_check',
      params: [
        { name: 'client_account_number', type: 'string',  kind: 'required', descPt: 'Número do destinatário', descEn: 'Recipient number' },
        { name: 'amount',                type: 'decimal', kind: 'required', descPt: 'Valor', descEn: 'Amount' },
        { name: 'store_account_number',  type: 'string',  kind: 'required', descPt: 'Conta BUSINESS', descEn: 'BUSINESS account' },
        { name: 'partner_transaction_id',type: 'string',  kind: 'required', descPt: 'ID único, 12 caracteres', descEn: 'Unique ID, 12 chars' },
        { name: 'payment_method',        type: 'enum',    kind: 'required', values: ['mpesa','emola','mkesh','imali'] },
        { name: 'transaction_type',      type: 'enum',    kind: 'fixed',    values: ['B2C'] },
      ],
      example: { client_account_number: '846002000', amount: '100.00', store_account_number: '290000002', partner_transaction_id: 'B2C25CHECKID1', payment_method: 'mpesa', transaction_type: 'B2C' },
      mockResponse: (b) => ({ data: { client_account_number: b.client_account_number, amount: b.amount, total: +(parseFloat(b.amount) * 1.0225).toFixed(3), fee: '0.0225', masked_name: currentEnv === 'sandbox' ? 'Indisponível' : 'A*** B***' } }),
    },
    b2c: {
      method: 'POST',
      path: '/payments',
      titleKey: 'b2c',
      params: [
        { name: 'client_account_number', type: 'string',  kind: 'required', descPt: 'Número do destinatário', descEn: 'Recipient number' },
        { name: 'amount',                type: 'decimal', kind: 'required', descPt: 'Valor', descEn: 'Amount' },
        { name: 'store_account_number',  type: 'string',  kind: 'required', descPt: 'Conta BUSINESS', descEn: 'BUSINESS account' },
        { name: 'partner_transaction_id',type: 'string',  kind: 'required', descPt: 'ID único, 12 caracteres', descEn: 'Unique ID, 12 chars' },
        { name: 'payment_method',        type: 'enum',    kind: 'required', values: ['mpesa','emola','mkesh','imali'] },
        { name: 'transaction_type',      type: 'enum',    kind: 'fixed',    values: ['B2C'] },
      ],
      example: { client_account_number: '846002000', amount: '100.00', store_account_number: '290000002', partner_transaction_id: 'B2C25TRANS001', payment_method: 'mpesa', transaction_type: 'B2C' },
      mockResponse: () => ({ code: 'IMS002', success: 'Created Successfully', type: 'IMS', message: currentLang === 'pt' ? 'Transferência feita com sucesso' : 'Success Transfer', messageLang: { pt: 'Transferência feita com sucesso', en: 'Success Transfer' } }),
    },
  };

  // ══════════════════════════════════════════════════════════
  // HELPERS
  // ══════════════════════════════════════════════════════════
  function rid(n = 12) {
    const c = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    return Array.from({length: n}, () => c[Math.floor(Math.random() * c.length)]).join('');
  }

  function randomToken() {
    return Math.random().toString(36).substr(2,8) + ':' +
           Math.random().toString(36).substr(2,24) + '...' +
           Math.random().toString(36).substr(2,8);
  }

  function fd(mins) {
    const d = new Date(Date.now() + mins * 60000);
    return d.toISOString().replace('T',' ').substr(0,19);
  }

  function now() {
    return new Date().toISOString().replace('T',' ').substr(0,19);
  }

  function esc(s) {
    return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
  }

  function syntaxHL(json) {
    if (typeof json !== 'string') json = JSON.stringify(json, null, 2);
    return json.replace(/("(\\u[a-zA-Z0-9]{4}|\\[^u]|[^\\"])*"(\s*:)?|\b(true|false|null)\b|-?\d+(?:\.\d*)?(?:[eE][+\-]?\d+)?)/g, m => {
      let cls = 'hl-num';
      if (/^"/.test(m)) cls = /:$/.test(m) ? 'hl-key' : 'hl-str';
      else if (/true|false/.test(m)) cls = 'hl-bool';
      else if (/null/.test(m)) cls = 'hl-null';
      return `<span class="${cls}">${m}</span>`;
    });
  }

  function kindClass(k) {
    return { required: 'k-req', optional: 'k-opt', fixed: 'k-fix' }[k] || '';
  }

  // ══════════════════════════════════════════════════════════
  // COPY TEXT
  // ══════════════════════════════════════════════════════════
  function copyText(text, btn) {
    navigator.clipboard.writeText(text).then(() => {
      const orig = btn.textContent;
      btn.textContent = t('copied');
      btn.classList.add('copied');
      setTimeout(() => { btn.textContent = orig; btn.classList.remove('copied'); }, 1800);
    });
  }

  // ══════════════════════════════════════════════════════════
  // i18n UPDATE (percorre o DOM e actualiza textos)
  // ══════════════════════════════════════════════════════════
  function updateI18nElements() {
    document.querySelectorAll('[data-i18n]').forEach(el => {
      const key = el.getAttribute('data-i18n');
      if (T[currentLang][key]) {
        el.textContent = T[currentLang][key];
      }
    });

    document.querySelectorAll('[data-i18n-html]').forEach(el => {
      const key = el.getAttribute('data-i18n-html');
      if (T[currentLang][key]) {
        el.innerHTML = T[currentLang][key];
      }
    });

    document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
      const key = el.getAttribute('data-i18n-placeholder');
      if (T[currentLang][key]) {
        el.setAttribute('placeholder', T[currentLang][key]);
      }
    });

    // Actualiza badge do ambiente
    const badge = document.getElementById('envBadge');
    if (badge) badge.textContent = t(currentEnv === 'sandbox' ? 'sandbox_badge' : 'live_badge');
    const sbBadge = document.getElementById('sbEnvBadge');
    if (sbBadge) sbBadge.textContent = t(currentEnv === 'sandbox' ? 'sandbox_badge' : 'live_badge');
  }

  // ══════════════════════════════════════════════════════════
  // SANDBOX DYNAMIC FIELDS
  // ══════════════════════════════════════════════════════════
  function renderSandboxFields(epId) {
    const ep = ENDPOINTS[epId];
    if (!ep) return;
    const container = document.getElementById('sbDynamicFields');
    if (!container) return;

    let html = '';
    ep.params.forEach(p => {
      if (p.kind === 'fixed') return;
      const val = ep.example[p.name] || '';
      const desc = currentLang === 'pt' ? (p.descPt || '') : (p.descEn || '');

      if (p.type === 'enum' && p.values) {
        html += `<div class="form-group">
          <label>${p.name} <span class="p-kind ${kindClass(p.kind)}">${p.kind}</span></label>
          <select id="sb_${p.name}" data-param="${p.name}">
            ${p.values.map(v => `<option value="${v}"${v===val?' selected':''}>${v}</option>`).join('')}
          </select>
          <div class="field-hint">${esc(desc)}</div>
        </div>`;
      } else {
        html += `<div class="form-group">
          <label>${p.name} <span class="p-kind ${kindClass(p.kind)}">${p.kind}</span></label>
          <input id="sb_${p.name}" data-param="${p.name}" type="text" value="${esc(val)}" placeholder="${esc(desc)}">
          <div class="field-err" id="err_${p.name}"></div>
          <div class="field-hint">${esc(desc)}</div>
        </div>`;
      }
    });

    container.innerHTML = html;
  }

  function collectSandboxBody(epId) {
    const ep = ENDPOINTS[epId];
    const body = {};
    let valid = true;

    ep.params.forEach(p => {
      if (p.kind === 'fixed') {
        body[p.name] = p.values[0];
        return;
      }
      const el = document.getElementById(`sb_${p.name}`);
      const err = document.getElementById(`err_${p.name}`);
      if (err) err.textContent = '';
      if (!el) return;

      const val = el.value.trim();

      if (p.kind === 'required' && !val) {
        if (err) err.textContent = t('err_required');
        valid = false; return;
      }
      if (!val && p.kind === 'optional') return;

      if (p.name === 'partner_transaction_id' && val && val.length !== 12) {
        if (err) err.textContent = t('err_txn12');
        valid = false; return;
      }
      if (p.name === 'amount' && val && parseFloat(val) < 10) {
        if (err) err.textContent = t('err_amount');
        valid = false; return;
      }

      body[p.name] = val;
    });

    return valid ? body : null;
  }

  // ══════════════════════════════════════════════════════════
  // REALCE DE SINTAXE (só visual: o textContent não muda, por isso copiar continua igual)
  // ══════════════════════════════════════════════════════════
  const HL_KEYWORDS = new Set(['curl', 'const', 'let', 'var', 'await', 'async', 'import', 'from', 'print',
    'function', 'return', 'new', 'echo', 'true', 'false', 'null', 'None', 'True', 'False']);
  const HL_RE = /(\/\/[^\n]*|#[^\n]*)|("(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*')|(\b\d+(?:\.\d+)?\b)|(\$[A-Za-z_]\w*)|((?<![\w-])--?[A-Za-z][\w-]*(?=\s))|\b([A-Za-z_]\w*)\b/g;
  const hlEsc = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

  function highlightHeaders(text) {
    return text.split('\n').map(line => {
      const i = line.indexOf(':');
      if (i < 1) return hlEsc(line);
      return `<span class="hl-key">${hlEsc(line.slice(0, i))}</span>:${hlEsc(line.slice(i + 1))}`;
    }).join('\n');
  }

  function highlightCode(text) {
    let out = '';
    let last = 0;
    let m;
    HL_RE.lastIndex = 0;
    while ((m = HL_RE.exec(text)) !== null) {
      out += hlEsc(text.slice(last, m.index));
      const [tok, comment, str, num, variable, flag, word] = m;
      if (comment) {
        // '#' dentro de um valor (ex. URL) não é comentário: só conta no início da linha ou após espaço
        const prev = text[m.index - 1];
        out += (comment[0] === '#' && prev && !/\s/.test(prev))
          ? hlEsc(tok) : `<span class="hl-com">${hlEsc(tok)}</span>`;
      } else if (str) {
        const rest = text.slice(m.index + tok.length).match(/^\s*(:|=>)/);
        out += `<span class="${rest ? 'hl-key' : 'hl-str'}">${hlEsc(tok)}</span>`;
      } else if (num) {
        out += `<span class="hl-num">${tok}</span>`;
      } else if (variable) {
        out += `<span class="hl-var">${hlEsc(tok)}</span>`;
      } else if (flag) {
        out += `<span class="hl-flag">${hlEsc(tok)}</span>`;
      } else if (word && HL_KEYWORDS.has(word)) {
        out += `<span class="hl-kw">${tok}</span>`;
      } else {
        out += hlEsc(tok);
      }
      last = m.index + tok.length;
    }
    return out + hlEsc(text.slice(last));
  }

  function setupHighlight() {
    document.querySelectorAll('pre code').forEach(code => {
      if (code.closest('.sb-shell') || code.dataset.hl) return;
      const text = code.textContent;
      const isHeaders = code.parentElement.classList.contains('lang-headers');
      code.innerHTML = isHeaders ? highlightHeaders(text) : highlightCode(text);
      code.dataset.hl = '1';
    });
  }

  // ══════════════════════════════════════════════════════════
  // SEPARADORES DE LINGUAGEM (cURL, Node.js, PHP, Python)
  // ══════════════════════════════════════════════════════════
  function setupCodeTabs() {
    document.addEventListener('click', (e) => {
      const tab = e.target.closest('.code-tab');
      if (!tab) return;
      const panel = tab.closest('.code-panel-inline');
      if (!panel) return;
      const lang = tab.dataset.lang;
      panel.querySelectorAll('.code-tab').forEach(t => t.classList.toggle('active', t === tab));
      panel.querySelectorAll('.code-body').forEach(b => {
        b.style.display = b.dataset.lang === lang ? '' : 'none';
      });
    });
  }

  // ══════════════════════════════════════════════════════════
  // COPY BUTTONS (inline code panels e blocos de código)
  // ══════════════════════════════════════════════════════════
  function setupCopyButtons() {
    document.addEventListener('click', (e) => {
      const btn = e.target.closest('.copy-btn');
      if (!btn) return;

      // Grupo de tabs do painel inline de código
      if (btn.hasAttribute('data-copy-group')) {
        const group = btn.getAttribute('data-copy-group');
        const panel = document.querySelector(`.code-panel-inline[data-section="${group}"]`);
        if (panel) {
          const activeTab = panel.querySelector('.code-tab.active');
          if (activeTab) {
            const lang = activeTab.dataset.lang;
            const body = panel.querySelector(`.code-body[data-lang="${lang}"]`);
            if (body) {
              const code = body.querySelector('pre code')?.textContent || '';
              copyText(code, btn);
              return;
            }
          }
        }
        // Fallback: copiar todo o conteúdo visível do primeiro código
        const firstBody = panel?.querySelector('.code-body:not([style*="display:none"]) pre code');
        if (firstBody) {
          copyText(firstBody.textContent, btn);
          return;
        }
      }

      // Endpoint banner copy
      if (btn.classList.contains('ep-copy-btn')) {
        const text = btn.dataset.copyText || btn.parentElement.querySelector('.ep-url')?.textContent || '';
        copyText(text, btn);
        return;
      }

      // Blocos de código estáticos (ex: auth, webhook)
      const codeBlock = btn.closest('.code-block');
      if (codeBlock) {
        const code = codeBlock.querySelector('pre code')?.textContent || '';
        copyText(code, btn);
        return;
      }

      // Copy no sandbox
      if (btn.id === 'sbCopyResp') {
        const respText = document.getElementById('sbRespBody')?.querySelector('pre code')?.textContent || '';
        copyText(respText, btn);
        return;
      }
    });
  }

  // ══════════════════════════════════════════════════════════
  // SANDBOX LOGIC
  // ══════════════════════════════════════════════════════════
  function setupSandbox() {
    const epSel  = document.getElementById('sbEndpoint');
    const runBtn = document.getElementById('sbRunBtn');
    if (!epSel || !runBtn) return;

    renderSandboxFields(epSel.value);

    epSel.addEventListener('change', () => renderSandboxFields(epSel.value));

    // Toggle password visibility
    const eyeBtn = document.getElementById('sbTokenEye');
    const tokenInput = document.getElementById('sbToken');
    if (eyeBtn && tokenInput) {
      eyeBtn.addEventListener('click', () => {
        tokenInput.type = tokenInput.type === 'password' ? 'text' : 'password';
        eyeBtn.classList.toggle('active');
      });
    }

    // Response tabs
    document.querySelectorAll('[data-resp-tab]').forEach(tab => {
      tab.addEventListener('click', () => {
        document.querySelectorAll('[data-resp-tab]').forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        const isHeaders = tab.dataset.respTab === 'headers';
        document.getElementById('sbRespBody').style.display    = isHeaders ? 'none' : '';
        document.getElementById('sbRespHeaders').style.display = isHeaders ? '' : 'none';
      });
    });

    runBtn.addEventListener('click', async () => {
      const epId = epSel.value;
      const tokenEl   = document.getElementById('sbToken');
      const clientEl  = document.getElementById('sbClientId');
      const tokenErr  = document.getElementById('sbTokenErr');
      const clientErr = document.getElementById('sbClientErr');

      tokenErr.textContent = '';
      clientErr.textContent = '';

      let valid = true;
      if (!tokenEl.value.trim())  { tokenErr.textContent  = t('err_token');  valid = false; }
      if (!clientEl.value.trim()) { clientErr.textContent = t('err_client'); valid = false; }
      if (!valid) return;

      const body = collectSandboxBody(epId);
      if (!body) return;

      const btnSpan = runBtn.querySelector('span');
      btnSpan.textContent = t('sending');
      runBtn.disabled = true;
      runBtn.classList.add('loading');

      const t0 = Date.now();
      const delay = 500 + Math.random() * 700;
      await new Promise(r => setTimeout(r, delay));
      const elapsed = Date.now() - t0;

      const ep = ENDPOINTS[epId];
      const mock = ep.mockResponse(body);
      const jsonStr = JSON.stringify(mock, null, 2);

      const respEl    = document.getElementById('sbRespBody');
      const statusEl  = document.getElementById('sbStatus');
      const copyResp  = document.getElementById('sbCopyResp');
      const respTabs  = document.getElementById('sbRespTabs');
      const footer    = document.getElementById('sbTermFooter');
      const timing    = document.getElementById('sbTiming');

      respEl.innerHTML = `<pre><code>${syntaxHL(esc(jsonStr))}</code></pre>`;
      respEl.style.display = '';
      document.getElementById('sbRespHeaders').style.display = 'none';

      statusEl.textContent = '200 OK';
      statusEl.className = 'resp-status ok';

      if (respTabs) respTabs.style.display = '';
      if (footer)   footer.style.display   = '';
      if (timing)   timing.textContent     = `${elapsed}ms`;

      copyResp.style.display = '';
      copyResp.onclick = null; // removemos handler antigo para evitar múltiplos, o global setup de copy vai capturar

      // Reset response tabs to body
      document.querySelectorAll('[data-resp-tab]').forEach(tab => {
        tab.classList.toggle('active', tab.dataset.respTab === 'body');
      });

      btnSpan.textContent = t('send');
      runBtn.disabled = false;
      runBtn.classList.remove('loading');
    });
  }

  // ══════════════════════════════════════════════════════════
  // SEARCH
  // ══════════════════════════════════════════════════════════
  function setupSearch() {
    const input = document.getElementById('searchInput');
    if (!input) return;

    input.placeholder = t('search_ph');

    input.addEventListener('input', () => {
      const q = input.value.toLowerCase().trim();
      document.querySelectorAll('#sidebar [data-nav]').forEach(link => {
        const text = link.textContent.toLowerCase();
        link.style.display = (!q || text.includes(q)) ? '' : 'none';
      });
      // Esconder group labels se não houver links visíveis
      document.querySelectorAll('.sb-group-label').forEach(label => {
        const section = label.nextElementSibling;
        let hasVisible = false;
        let sibling = section;
        while (sibling && !sibling.classList.contains('sb-group-label')) {
          if (sibling.style.display !== 'none') hasVisible = true;
          sibling = sibling.nextElementSibling;
        }
        label.style.display = (q && !hasVisible) ? 'none' : '';
      });
    });

    // ⌘K / Ctrl+K focus
    document.addEventListener('keydown', e => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        input.focus();
        input.select();
      }
    });
  }

  // ══════════════════════════════════════════════════════════
  // THEME
  // ══════════════════════════════════════════════════════════
  function setupTheme() {
    const saved = localStorage.getItem('imali_theme') || 'dark';
    setTheme(saved);

    ['themeToggle','themeToggleLight'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.addEventListener('click', () => {
        const curr = document.documentElement.getAttribute('data-theme');
        setTheme(curr === 'dark' ? 'light' : 'dark');
      });
    });
  }

  function setTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('imali_theme', theme);
    const dark  = document.getElementById('themeToggle');
    const light = document.getElementById('themeToggleLight');
    if (dark)  dark.style.display  = theme === 'dark'  ? '' : 'none';
    if (light) light.style.display = theme === 'light' ? '' : 'none';
  }

  // ══════════════════════════════════════════════════════════
  // ENV TOGGLE
  // ══════════════════════════════════════════════════════════
  function setupEnv() {
    document.querySelectorAll('.env-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        currentEnv = btn.dataset.env;
        document.querySelectorAll('.env-btn').forEach(b => b.classList.toggle('active', b.dataset.env === currentEnv));
        updateI18nElements(); // actualiza badges
      });
    });
  }

  // ══════════════════════════════════════════════════════════
  // LANG TOGGLE
  // ══════════════════════════════════════════════════════════
  function setupLang() {
    document.querySelectorAll('.lang-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        currentLang = btn.dataset.lang;
        localStorage.setItem('imaliway-lang', currentLang);
        document.querySelectorAll('.lang-btn').forEach(b => b.classList.toggle('active', b.dataset.lang === currentLang));
        updateI18nElements();
        // Se o sandbox estiver activo, recria os campos dinâmicos
        if (document.getElementById('sandbox') && isSectionInViewport('sandbox')) {
          const epSel = document.getElementById('sbEndpoint');
          if (epSel) renderSandboxFields(epSel.value);
        }
        // Actualiza placeholder da pesquisa
        const searchInput = document.getElementById('searchInput');
        if (searchInput) searchInput.placeholder = t('search_ph');
      });
    });
  }

  function isSectionInViewport(id) {
    const el = document.getElementById(id);
    if (!el) return false;
    const rect = el.getBoundingClientRect();
    return rect.top < window.innerHeight && rect.bottom > 0;
  }

  // ══════════════════════════════════════════════════════════
  // SCROLL SPY (actualiza active no sidebar)
  // ══════════════════════════════════════════════════════════
  function setupScrollSpy() {
    const sections = document.querySelectorAll('.doc-section');
    const navLinks = document.querySelectorAll('#sidebar [data-nav]');

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const id = entry.target.id;
          navLinks.forEach(link => {
            link.classList.toggle('active', link.dataset.nav === id);
          });
        }
      });
    }, { rootMargin: '-20% 0px -80% 0px', threshold: 0 });

    sections.forEach(section => observer.observe(section));
  }

  // ══════════════════════════════════════════════════════════
  // TROCA DO PAINEL DE CÓDIGO (fade in/out ao encadear secções)
  // ══════════════════════════════════════════════════════════
  function setupCodePanelSwap() {
    const codeSections = document.querySelectorAll('.doc-section.has-code');
    if (!codeSections.length) return;

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        const panel = entry.target.querySelector('.code-panel-inline');
        if (panel) panel.classList.toggle('is-active', entry.isIntersecting);
      });
    }, { rootMargin: '-10% 0px -65% 0px', threshold: 0 });

    codeSections.forEach(section => observer.observe(section));
  }

  // ══════════════════════════════════════════════════════════
  // SIDEBAR TOGGLE (mobile: mostra overlay · desktop: colapsa coluna)
  // ══════════════════════════════════════════════════════════
  function setupMobile() {
    const toggle = document.getElementById('menuToggle');
    const sb = document.getElementById('sidebar');
    const layout = document.querySelector('.layout');
    if (toggle && sb) {
      toggle.addEventListener('click', () => {
        sb.classList.toggle('open');               // mobile: desliza para dentro
        layout?.classList.toggle('sidebar-collapsed'); // desktop: colapsa a coluna
        toggle.classList.toggle('active');
      });
      document.getElementById('mainContent')?.addEventListener('click', (e) => {
        if (!e.target.closest('.sidebar') && !e.target.closest('.menu-toggle')) {
          sb.classList.remove('open');
        }
      });
    }
  }

  // ══════════════════════════════════════════════════════════
  // TOPBAR CTA
  // ══════════════════════════════════════════════════════════
  function setupCTA() {
    const btn = document.querySelector('.topbar-cta');
    if (btn) {
      btn.addEventListener('click', () => {
        window.location.href = '/imaliway-hero5-aprovacao/Formulario/index.html';
      });
    }
  }

  // A sidebar deve começar sempre aberta (não persiste estado colapsado entre
  // carregamentos, incluindo restauro via bfcache ao usar o botão "Voltar").
  function resetSidebarOpen() {
    document.querySelector('.layout')?.classList.remove('sidebar-collapsed');
    document.getElementById('sidebar')?.classList.remove('open');
    document.getElementById('menuToggle')?.classList.remove('active');
  }

  // ══════════════════════════════════════════════════════════
  // INIT
  // ══════════════════════════════════════════════════════════
  document.addEventListener('DOMContentLoaded', () => {
    resetSidebarOpen();
    document.querySelectorAll('.lang-btn').forEach(b => b.classList.toggle('active', b.dataset.lang === currentLang));
    setupTheme();
    setupLang();
    setupEnv();
    setupSearch();
    setupCopyButtons();
    setupHighlight();
    setupCodeTabs();
    setupCTA();
    setupMobile();
    setupScrollSpy();
    setupCodePanelSwap();

    // Activar o sandbox se houver, mas apenas se a secção existir
    if (document.getElementById('sandbox')) {
      setupSandbox();
    }

    // Marcar o link activo inicial com base na hash
    const hash = window.location.hash.slice(1);
    if (hash) {
      const activeLink = document.querySelector(`#sidebar [data-nav="${hash}"]`);
      if (activeLink) activeLink.classList.add('active');
    }

    updateI18nElements();
  });

  // Cobre o caso de a página ser restaurada da bfcache (ex: botão "Voltar"),
  // que não dispara DOMContentLoaded de novo.
  window.addEventListener('pageshow', (e) => {
    if (e.persisted) resetSidebarOpen();
  });

})();