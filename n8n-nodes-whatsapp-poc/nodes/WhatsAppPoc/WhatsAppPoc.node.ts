import {
	IExecuteFunctions,
	INodeExecutionData,
	INodeType,
	INodeTypeDescription,
	NodeOperationError,
} from 'n8n-workflow';

export class WhatsAppPoc implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'WhatsApp POC',
		name: 'huu-whatsAppPoc',
		icon: 'file:whatsapp.svg',
		group: ['output'],
		version: 1,
		subtitle: '={{$parameter["operation"]}}',
		description: 'Enviar mensagens WhatsApp via API POC',
		defaults: {
			name: 'WhatsApp POC',
		},
		inputs: ['main'],
		outputs: ['main'],
		credentials: [
			{
				name: 'whatsAppPocApi',
				required: true,
			},
		],
		properties: [
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				options: [
					{
						name: 'Send Message',
						value: 'sendMessage',
						description: 'Send a text message to a phone number',
						action: 'Send a text message',
					},
					{
						name: 'Send Audio',
						value: 'sendAudio',
						description: 'Send audio/voice message (MP3) with realistic recording simulation',
						action: 'Send audio message',
					},
					{
						name: 'Send Image',
						value: 'sendImage',
						description: 'Send image (JPEG, PNG, WebP) rendered in WhatsApp',
						action: 'Send image',
					},
					{
						name: 'Send File',
						value: 'sendFile',
						description: 'Send file/document (PDF, ZIP, Office, etc)',
						action: 'Send file/document',
					},
				],
				default: 'sendMessage',
			},
			{
				displayName: 'Phone Number',
				name: 'phoneNumber',
				type: 'string',
				default: '',
				required: true,
				displayOptions: {
					show: {
						operation: ['sendMessage'],
					},
				},
				placeholder: '5511999999999',
				description: 'Phone number with country code (without +)',
			},
			{
				displayName: 'Message',
				name: 'message',
				type: 'string',
				typeOptions: {
					rows: 4,
				},
				default: '',
				required: true,
				displayOptions: {
					show: {
						operation: ['sendMessage'],
					},
				},
				description: 'The text message to send',
			},
			// Audio operation parameters
			{
				displayName: 'Phone Number',
				name: 'phoneNumberAudio',
				type: 'string',
				default: '',
				required: true,
				displayOptions: {
					show: {
						operation: ['sendAudio'],
					},
				},
				placeholder: '5511999999999',
				description: 'Phone number with country code (without +)',
			},
			{
				displayName: 'Audio (Base64)',
				name: 'audioBase64',
				type: 'string',
				typeOptions: {
					rows: 4,
				},
				default: '',
				required: true,
				displayOptions: {
					show: {
						operation: ['sendAudio'],
					},
				},
				placeholder: 'data:audio/mpeg;base64,... or raw base64 string',
				description: 'MP3 audio file in base64 format. Can include data URI prefix or raw base64.',
			},
			// Image operation parameters
			{
				displayName: 'Phone Number',
				name: 'phoneNumberImage',
				type: 'string',
				default: '',
				required: true,
				displayOptions: {
					show: {
						operation: ['sendImage'],
					},
				},
				placeholder: '5511999999999',
				description: 'Phone number with country code (without +)',
			},
			{
				displayName: 'Image (Base64)',
				name: 'imageBase64',
				type: 'string',
				typeOptions: {
					rows: 4,
				},
				default: '',
				required: true,
				displayOptions: {
					show: {
						operation: ['sendImage'],
					},
				},
				placeholder: 'data:image/jpeg;base64,... or raw base64 string',
				description: 'Image file in base64 format. Can include data URI prefix or raw base64.',
			},
			{
				displayName: 'MIME Type',
				name: 'imageMimeType',
				type: 'options',
				options: [
					{
						name: 'JPEG',
						value: 'image/jpeg',
					},
					{
						name: 'PNG',
						value: 'image/png',
					},
					{
						name: 'WebP',
						value: 'image/webp',
					},
					{
						name: 'GIF',
						value: 'image/gif',
					},
				],
				default: 'image/jpeg',
				displayOptions: {
					show: {
						operation: ['sendImage'],
					},
				},
				description: 'Image file type',
			},
			{
				displayName: 'Caption',
				name: 'imageCaption',
				type: 'string',
				default: '',
				displayOptions: {
					show: {
						operation: ['sendImage'],
					},
				},
				description: 'Optional caption for the image',
			},
			// File operation parameters
			{
				displayName: 'Phone Number',
				name: 'phoneNumberFile',
				type: 'string',
				default: '',
				required: true,
				displayOptions: {
					show: {
						operation: ['sendFile'],
					},
				},
				placeholder: '5511999999999',
				description: 'Phone number with country code (without +)',
			},
			{
				displayName: 'File (Base64)',
				name: 'fileBase64',
				type: 'string',
				typeOptions: {
					rows: 4,
				},
				default: '',
				required: true,
				displayOptions: {
					show: {
						operation: ['sendFile'],
					},
				},
				placeholder: 'data:application/pdf;base64,... or raw base64 string',
				description: 'File content in base64 format. Can include data URI prefix or raw base64.',
			},
			{
				displayName: 'MIME Type',
				name: 'fileMimeType',
				type: 'options',
				options: [
					{
						name: 'PDF',
						value: 'application/pdf',
					},
					{
						name: 'ZIP',
						value: 'application/zip',
					},
					{
						name: 'RAR',
						value: 'application/x-rar-compressed',
					},
					{
						name: 'MP3 (as document)',
						value: 'audio/mpeg',
					},
					{
						name: 'M4A',
						value: 'audio/mp4',
					},
					{
						name: 'MP4 Video',
						value: 'video/mp4',
					},
					{
						name: 'DOC',
						value: 'application/msword',
					},
					{
						name: 'DOCX',
						value: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
					},
					{
						name: 'XLS',
						value: 'application/vnd.ms-excel',
					},
					{
						name: 'XLSX',
						value: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
					},
					{
						name: 'TXT',
						value: 'text/plain',
					},
					{
						name: 'Custom',
						value: 'custom',
					},
				],
				default: 'application/pdf',
				displayOptions: {
					show: {
						operation: ['sendFile'],
					},
				},
				description: 'File MIME type',
			},
			{
				displayName: 'Custom MIME Type',
				name: 'customMimeType',
				type: 'string',
				default: '',
				required: true,
				displayOptions: {
					show: {
						operation: ['sendFile'],
						fileMimeType: ['custom'],
					},
				},
				placeholder: 'application/octet-stream',
				description: 'Custom MIME type for the file',
			},
			{
				displayName: 'Filename',
				name: 'filename',
				type: 'string',
				default: '',
				required: true,
				displayOptions: {
					show: {
						operation: ['sendFile'],
					},
				},
				placeholder: 'document.pdf',
				description: 'Filename with extension',
			},
			{
				displayName: 'Caption',
				name: 'fileCaption',
				type: 'string',
				default: '',
				displayOptions: {
					show: {
						operation: ['sendFile'],
					},
				},
				description: 'Optional caption for the file',
			},
		],
	};

	async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
		const items = this.getInputData();
		const returnData: INodeExecutionData[] = [];

		const credentials = await this.getCredentials('whatsAppPocApi');
		const apiUrl = credentials.apiUrl as string;

		// Helper function to clean base64 string (remove data URI prefix if present)
		const cleanBase64 = (base64String: string): string => {
			if (!base64String) return '';
			// Remove data URI prefix if present (e.g., "data:image/jpeg;base64,")
			const base64Regex = /^data:[^;]+;base64,/;
			return base64String.replace(base64Regex, '').trim();
		};

		for (let i = 0; i < items.length; i++) {
			try {
				const operation = this.getNodeParameter('operation', i) as string;

				if (operation === 'sendMessage') {
					const phoneNumber = this.getNodeParameter('phoneNumber', i) as string;
					const message = this.getNodeParameter('message', i) as string;

					// Validação
					if (!phoneNumber) {
						throw new NodeOperationError(
							this.getNode(),
							'Phone number is required',
							{ itemIndex: i }
						);
					}

					if (!message) {
						throw new NodeOperationError(
							this.getNode(),
							'Message is required',
							{ itemIndex: i }
						);
					}

					// Fazer request para API
					const response = await this.helpers.request({
						method: 'POST',
						url: `${apiUrl}/session/send`,
						body: {
							to: phoneNumber,
							text: message,
						},
						json: true,
					});

					// Extrair dados da resposta
					const messageData = response.message || response;

					// Retornar dados estruturados com messageId em destaque
					returnData.push({
						json: {
							success: response.success !== false,
							messageId: messageData.messageId || messageData.id,
							to: messageData.to,
							toNumber: messageData.toNumber || phoneNumber,
							body: messageData.body || message,
							timestamp: messageData.timestamp,
							ack: messageData.ack,
							type: 'text',
							// Manter resposta completa para compatibilidade
							raw: response,
						},
						pairedItem: { item: i },
					});
				} else if (operation === 'sendAudio') {
					const phoneNumber = this.getNodeParameter('phoneNumberAudio', i) as string;
					let audioBase64 = this.getNodeParameter('audioBase64', i) as string;

					// Validação
					if (!phoneNumber) {
						throw new NodeOperationError(
							this.getNode(),
							'Phone number is required',
							{ itemIndex: i }
						);
					}

					if (!audioBase64) {
						throw new NodeOperationError(
							this.getNode(),
							'Audio base64 is required',
							{ itemIndex: i }
						);
					}

					// Limpar base64 (remover data URI se presente)
					audioBase64 = cleanBase64(audioBase64);

					// Fazer request para API
					const response = await this.helpers.request({
						method: 'POST',
						url: `${apiUrl}/session/send-audio`,
						body: {
							to: phoneNumber,
							audio: audioBase64,
						},
						json: true,
						timeout: 120000, // 2 minutos (áudio pode demorar devido à simulação)
					});

					// Extrair dados da resposta
					const audioData = response.audio || response;

					// Retornar dados estruturados
					returnData.push({
						json: {
							success: response.success !== false,
							messageId: audioData.messageId || audioData.id,
							to: audioData.to,
							toNumber: audioData.toNumber || phoneNumber,
							type: 'audio',
							duration: audioData.duration,
							timestamp: audioData.timestamp,
							ack: audioData.ack,
							// Manter resposta completa para compatibilidade
							raw: response,
						},
						pairedItem: { item: i },
					});
				} else if (operation === 'sendImage') {
					const phoneNumber = this.getNodeParameter('phoneNumberImage', i) as string;
					let imageBase64 = this.getNodeParameter('imageBase64', i) as string;
					const mimeType = this.getNodeParameter('imageMimeType', i) as string;
					const caption = this.getNodeParameter('imageCaption', i, '') as string;

					// Validação
					if (!phoneNumber) {
						throw new NodeOperationError(
							this.getNode(),
							'Phone number is required',
							{ itemIndex: i }
						);
					}

					if (!imageBase64) {
						throw new NodeOperationError(
							this.getNode(),
							'Image base64 is required',
							{ itemIndex: i }
						);
					}

					// Limpar base64 (remover data URI se presente)
					imageBase64 = cleanBase64(imageBase64);

					// Fazer request para API
					const response = await this.helpers.request({
						method: 'POST',
						url: `${apiUrl}/session/send-image`,
						body: {
							to: phoneNumber,
							image: imageBase64,
							mimeType,
							caption,
						},
						json: true,
						timeout: 60000, // 1 minuto
					});

					// Extrair dados da resposta
					const imageData = response.image || response;

					// Retornar dados estruturados
					returnData.push({
						json: {
							success: response.success !== false,
							messageId: imageData.messageId || imageData.id,
							to: imageData.to,
							toNumber: imageData.toNumber || phoneNumber,
							type: 'image',
							mimeType: imageData.mimeType,
							size: imageData.size,
							caption: imageData.caption || caption,
							timestamp: imageData.timestamp,
							ack: imageData.ack,
							// Manter resposta completa para compatibilidade
							raw: response,
						},
						pairedItem: { item: i },
					});
				} else if (operation === 'sendFile') {
					const phoneNumber = this.getNodeParameter('phoneNumberFile', i) as string;
					let fileBase64 = this.getNodeParameter('fileBase64', i) as string;
					let mimeType = this.getNodeParameter('fileMimeType', i) as string;
					const filename = this.getNodeParameter('filename', i) as string;
					const caption = this.getNodeParameter('fileCaption', i, '') as string;

					// Se MIME type for custom, usar o valor customizado
					if (mimeType === 'custom') {
						const customMimeType = this.getNodeParameter('customMimeType', i) as string;
						if (!customMimeType) {
							throw new NodeOperationError(
								this.getNode(),
								'Custom MIME type is required when "Custom" is selected',
								{ itemIndex: i }
							);
						}
						mimeType = customMimeType;
					}

					// Validação
					if (!phoneNumber) {
						throw new NodeOperationError(
							this.getNode(),
							'Phone number is required',
							{ itemIndex: i }
						);
					}

					if (!fileBase64) {
						throw new NodeOperationError(
							this.getNode(),
							'File base64 is required',
							{ itemIndex: i }
						);
					}

					if (!filename) {
						throw new NodeOperationError(
							this.getNode(),
							'Filename is required',
							{ itemIndex: i }
						);
					}

					// Limpar base64 (remover data URI se presente)
					fileBase64 = cleanBase64(fileBase64);

					// Fazer request para API
					const response = await this.helpers.request({
						method: 'POST',
						url: `${apiUrl}/session/send-file`,
						body: {
							to: phoneNumber,
							file: fileBase64,
							mimeType,
							filename,
							caption,
						},
						json: true,
						timeout: 120000, // 2 minutos (arquivos grandes podem demorar)
					});

					// Extrair dados da resposta
					const fileData = response.file || response;

					// Retornar dados estruturados
					returnData.push({
						json: {
							success: response.success !== false,
							messageId: fileData.messageId || fileData.id,
							to: fileData.to,
							toNumber: fileData.toNumber || phoneNumber,
							type: 'document',
							filename: fileData.filename || filename,
							mimeType: fileData.mimeType || mimeType,
							size: fileData.size,
							caption: fileData.caption || caption,
							timestamp: fileData.timestamp,
							ack: fileData.ack,
							// Manter resposta completa para compatibilidade
							raw: response,
						},
						pairedItem: { item: i },
					});
				}
			} catch (error) {
				if (this.continueOnFail()) {
					returnData.push({
						json: {
							error: error.message,
							operation: this.getNodeParameter('operation', i) as string,
							itemIndex: i,
						},
						pairedItem: { item: i },
					});
					continue;
				}
				throw error;
			}
		}

		return [returnData];
	}
}
