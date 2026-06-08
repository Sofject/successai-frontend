import { config } from "src/config";
export const getUnipileHostedAuthUrl = async (type, userId, workspaceId, reconnectAccountId) => {
    let bodyObj = {
        type,
        providers: ['LINKEDIN'],
        api_url: config.UNIPILE_DSN,
        expiresOn: new Date(Date.now() + 5 * 60 * 1000).toISOString(), // current time + 5 minutes
        notify_url: `${config.API_BASE_URL}/multichannel/linkedinAccountConnectionWebhook`,
        name: `${userId} ${workspaceId}`,
        success_redirect_url: `${window.location.origin}/linkedinAuth-success-callkback`,
        failure_redirect_url: `${window.location.origin}/linkedinAuth-failure-callkback`,
    };
    console.log("bodyObj", bodyObj);
    if(type === "reconnect"){
        bodyObj = {
            ...bodyObj,
            reconnect_account: reconnectAccountId
        }
    }
    console.log("bodyObj", bodyObj);
    const options = {
        method: 'POST',
        headers: {
            accept: 'application/json',
            'content-type': 'application/json',
            'X-API-KEY': config.UNIPILE_ACCESS_TOKEN
        },
        body: JSON.stringify(bodyObj)
    };

    const response = await fetch(`${config.UNIPILE_DSN}/api/v1/hosted/accounts/link`, options);
    const data = await response.json();
    if (data.detail) {
        throw new Error(data.detail);
    } else {
        return data.url;
    }
}