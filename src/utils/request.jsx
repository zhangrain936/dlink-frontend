import {hostName, loginOutUrl} from '@/config/WebConfig';
import {message} from 'antd';
const messageObx = message;
export const post = (url, body, result, error, header) => {
    if (!(body instanceof String)) {
        body = JSON.stringify(body);
    }
    return send(url, 'POST', body, result, error, header);
};

export const get = (url, result, error, header) => {
    return send(url, 'GET', null, result, error, header);
};

export const send = (url, method, body, result, error, header) => {
    let item = localStorage.getItem('token');
    let headers = {'Content-Type': 'application/json'};
    if (item) {
        headers = {...headers, Authorization: 'Bearer ' + item};
    }
    if (null != header) {
        headers = {...headers, ...header};
    }
    let req = {method: method, mode: 'cors', headers: headers};
    if (null != body && !('' === body)) {
        req['body'] = body;
    }
    let responsePromise = fetch(hostName + url, req);
    if (url === loginOutUrl) {
        responsePromise
            .then((res) => {
                if (null != result) {
                    return result(res);
                }
            });
        return;
    }
    responsePromise
        .then((res) => res.json())
        .then(({success, message, data, status}) => {
            if (!success) {
                if (401 === status) {
                    messageObx.open({
                        type: 'error',
                        content: 'Please log in and operate',
                    });
                    location.hash = '#/user/login';
                    return;
                }
                if (null != error) {
                    return error({success, message, data});
                } else {
                    messageObx.open({
                        type: 'error',
                        content: message,
                    });
                }
                return {};
            }
            if (null != result) {
                return result(data, {success, message, data});
            }
        }).catch(error => {
        console.error('There was a problem with the fetch operation:', error);
    });
};
