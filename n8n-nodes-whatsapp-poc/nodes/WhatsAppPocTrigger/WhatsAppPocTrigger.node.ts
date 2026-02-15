import {
	IHookFunctions,
	INodeType,
	INodeTypeDescription,
	IWebhookFunctions,
	IWebhookResponseData,
} from 'n8n-workflow';

export class WhatsAppPocTrigger implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'WhatsApp POC Trigger',
		name: 'huu-whatsAppPocTrigger',
		icon: 'file:whatsapp.svg',
		group: ['trigger'],
		version: 1,
		description: 'Starts the workflow when WhatsApp messages are received',
		defaults: {
			name: 'WhatsApp POC Trigger',
		},
		inputs: [],
		outputs: ['main'],
		credentials: [
			{
				name: 'whatsAppPocApi',
				required: true,
			},
		],
		webhooks: [
			{
				name: 'default',
				httpMethod: 'POST',
				responseMode: 'onReceived',
				path: 'whatsapp-poc',
			},
		],
		properties: [
			{
				displayName: 'Events',
				name: 'events',
				type: 'multiOptions',
				options: [
					{
						name: 'Message Received',
						value: 'message',
						description: 'Trigger when a message is received from others',
					},
					{
						name: 'Own Message Sent',
						value: 'message_own',
						description: 'Trigger when you send a message (e.g., to yourself)',
					},
					{
						name: 'Reply Received',
						value: 'message_reply',
						description: 'Trigger when someone replies to a message',
					},
				],
				default: ['message'],
				required: true,
				description: 'Events that trigger the workflow',
			},
		],
	};

	webhookMethods = {
		default: {
			async checkExists(this: IHookFunctions): Promise<boolean> {
				const webhookData = this.getWorkflowStaticData('node');
				return !!webhookData.webhookId;
			},

			async create(this: IHookFunctions): Promise<boolean> {
				const credentials = await this.getCredentials('whatsAppPocApi');
				const apiUrl = credentials.apiUrl as string;
				const webhookUrl = this.getNodeWebhookUrl('default') as string;
				const webhookData = this.getWorkflowStaticData('node');
				const events = this.getNodeParameter('events') as string[];

				try {
					const response = await this.helpers.request({
						method: 'POST',
						url: `${apiUrl}/webhooks/register`,
						body: {
							url: webhookUrl,
							events,
						},
						json: true,
					});

					webhookData.webhookId = response.webhook.id;

					console.log('[WhatsApp POC] Webhook registrado:', response.webhook.id);

					return true;
				} catch (error) {
					console.error('[WhatsApp POC] Erro ao registrar webhook:', error);
					return false;
				}
			},

			async delete(this: IHookFunctions): Promise<boolean> {
				const credentials = await this.getCredentials('whatsAppPocApi');
				const apiUrl = credentials.apiUrl as string;
				const webhookData = this.getWorkflowStaticData('node');

				if (!webhookData.webhookId) {
					return true;
				}

				try {
					await this.helpers.request({
						method: 'DELETE',
						url: `${apiUrl}/webhooks/${webhookData.webhookId}`,
						json: true,
					});

					delete webhookData.webhookId;

					console.log('[WhatsApp POC] Webhook deletado');

					return true;
				} catch (error) {
					console.error('[WhatsApp POC] Erro ao deletar webhook:', error);
					return false;
				}
			},
		},
	};

	async webhook(this: IWebhookFunctions): Promise<IWebhookResponseData> {
		const bodyData = this.getBodyData() as any;

		// Estruturar dados de acordo com o tipo de evento
		const event = bodyData.event;
		const eventData = bodyData.data || {};
		const timestamp = bodyData.timestamp;

		let outputData: any = {
			event,
			timestamp,
		};

		// Verificar se é um reply (presente em qualquer tipo de evento)
		const hasReplyData = eventData.quotedMessageId || eventData.quotedMessage;

		if (event === 'message') {
			// Mensagem recebida de outros
			outputData = {
				...outputData,
				messageId: eventData.id,
				from: eventData.from,
				fromNumber: eventData.fromNumber,
				body: eventData.body,
				messageTimestamp: eventData.timestamp,
				hasMedia: eventData.hasMedia || false,
				fromMe: false,
				// Incluir arquivos de mídia (se houver)
				files: eventData.files || [],
				raw: bodyData,
			};

			// Se tiver dados de reply, adicionar
			if (hasReplyData) {
				outputData.isReply = true;
				outputData.quotedMessageId = eventData.quotedMessageId;
				outputData.quotedMessage = {
					id: eventData.quotedMessage?.id,
					body: eventData.quotedMessage?.body,
					from: eventData.quotedMessage?.from,
					fromNumber: eventData.quotedMessage?.fromNumber,
					timestamp: eventData.quotedMessage?.timestamp,
					hasMedia: eventData.quotedMessage?.hasMedia || false,
					files: eventData.quotedMessage?.files || [],
				};
			}
		} else if (event === 'message_own') {
			// Mensagem enviada por você (ex: para si mesmo)
			outputData = {
				...outputData,
				messageId: eventData.id,
				to: eventData.to,
				toNumber: eventData.toNumber,
				body: eventData.body,
				messageTimestamp: eventData.timestamp,
				hasMedia: eventData.hasMedia || false,
				fromMe: true,
				// Incluir arquivos de mídia (se houver)
				files: eventData.files || [],
				raw: bodyData,
			};

			// Se tiver dados de reply, adicionar
			if (hasReplyData) {
				outputData.isReply = true;
				outputData.quotedMessageId = eventData.quotedMessageId;
				outputData.quotedMessage = {
					id: eventData.quotedMessage?.id,
					body: eventData.quotedMessage?.body,
					from: eventData.quotedMessage?.from,
					fromNumber: eventData.quotedMessage?.fromNumber,
					timestamp: eventData.quotedMessage?.timestamp,
					hasMedia: eventData.quotedMessage?.hasMedia || false,
					files: eventData.quotedMessage?.files || [],
				};
			}
		} else if (event === 'message_reply') {
			// Reply detectado como evento separado
			outputData = {
				...outputData,
				// Dados da resposta (nova mensagem)
				messageId: eventData.messageId,
				from: eventData.from,
				fromNumber: eventData.fromNumber,
				to: eventData.to,
				toNumber: eventData.toNumber,
				body: eventData.body,
				messageTimestamp: eventData.timestamp,
				fromMe: eventData.fromMe || false,
				hasMedia: eventData.hasMedia || false,
				// Incluir arquivos de mídia da resposta (se houver)
				files: eventData.files || [],
				// Dados da mensagem original (que foi respondida)
				isReply: true,
				quotedMessageId: eventData.quotedMessageId,
				quotedMessage: {
					id: eventData.quotedMessage?.id,
					body: eventData.quotedMessage?.body,
					from: eventData.quotedMessage?.from,
					fromNumber: eventData.quotedMessage?.fromNumber,
					timestamp: eventData.quotedMessage?.timestamp,
					fromMe: eventData.quotedMessage?.fromMe || false,
					hasMedia: eventData.quotedMessage?.hasMedia || false,
					// Incluir arquivos da mensagem original quotada (se houver)
					files: eventData.quotedMessage?.files || [],
				},
				raw: bodyData,
			};
		} else {
			// Evento desconhecido - retornar dados brutos
			outputData = {
				...outputData,
				...eventData,
				raw: bodyData,
			};
		}

		// Retornar dados estruturados
		return {
			workflowData: [this.helpers.returnJsonArray([outputData])],
		};
	}
}
