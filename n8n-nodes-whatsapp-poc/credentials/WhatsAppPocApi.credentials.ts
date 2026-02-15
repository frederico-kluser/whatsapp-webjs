import {
	ICredentialType,
	INodeProperties,
} from 'n8n-workflow';

export class WhatsAppPocApi implements ICredentialType {
	name = 'whatsAppPocApi';
	displayName = 'WhatsApp POC API';
	documentationUrl = 'https://github.com/seu-usuario/n8n-nodes-whatsapp-poc';
	properties: INodeProperties[] = [
		{
			displayName: 'API URL',
			name: 'apiUrl',
			type: 'string',
			default: 'http://localhost:3000',
			required: true,
			description: 'URL base da API WhatsApp POC',
			placeholder: 'http://localhost:3000',
		},
	];
}
