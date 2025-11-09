import CryptoJS from 'crypto-js'

describe('API Automation - Create VA', () => {
    const endpoint = 'https://api-stage.mcpayment.id/va'
    const merchant_index = 'MCP2023011830'
    const secret_unbound_id = '0x00558c744cb597f6b0'
    const hash_key = 'fsNmnFkUGG8nhKYpQGzDWQ4bMQZKA6QGBBRgrbx+tMI'

    const body = {
        external_id: `ID-${Date.now()}`, //dibuat unik
        order_id: 'Test-04',
        currency: 'IDR',
        payment_method: 'bank_transfer',
        payment_channel: 'MANDIRI',
        payment_details: {
            billing_name: 'Bambang',
            payment_system: 'CLOSED',
            amount: 10000,
            expired_time: '',
            transaction_description: 'Pemebelian Pulsa'
        },
        customer_details: {
            email: 'bambangakbarsudibyo@gmail.com',
            full_name: 'bambang akbar sudibyo',
            phone: '0898888888'
        },
        additional_data: '',
        callback_url: 'https://mcpid.proxy.beeceptor.com'
    }

    // Generate Header
    const authString = `${merchant_index}:${secret_unbound_id}`
    const authorization = 'Basic ' + btoa(authString)
    const signatureString = hash_key + body.external_id + body.order_id
    const xReqSignature = CryptoJS.SHA256(signatureString).toString(CryptoJS.enc.Hex)


    const headers = {
        'Content-Type': 'application/json',
        Authorization: authorization,
        'x-req-signature': xReqSignature,
        'x-version': 'v3'
    }

    it('TC_01 Create VA successfully', () => {


        cy.request({
            method: 'POST',
            url: endpoint,
            headers,
            body,
            failOnStatusCode: false
        }).then((res) => {
            cy.log(JSON.stringify(res.body))

            //Assertion
            expect(res.status).to.eq(200);
            expect(res.body.response_code).to.eq('00')
        })
    })

    it('TC_02 Duplicate data', () => {
        cy.request({
            method: 'POST',
            url: endpoint,
            headers,
            body,
            failOnStatusCode: false
        }).then((res) => {
            cy.log(JSON.stringify(res.body))

            // Assertion
            expect(res.status).to.eq(400)
            expect(res.body.response_code).to.eq('01')
            expect(res.body.response_message).to.contain('external_id already exist')
        })
    })

    it('TC_03 Create VA invalid (Missing Currency)', () => {
        const missingCurrencyBody = {
            ...body,
            currency: '' // currency dikosongkan
        }

        // Karena external_id berubah, generate signature baru
        const invalidSignatureString = hash_key + missingCurrencyBody.external_id + missingCurrencyBody.order_id
        const invalidXReqSignature = CryptoJS.SHA256(invalidSignatureString).toString(CryptoJS.enc.Hex)

        const invalidHeaders = {
            ...headers,
            'x-req-signature': invalidXReqSignature
        }

        cy.request({
            method: 'POST',
            url: endpoint,
            headers: invalidHeaders,
            body: missingCurrencyBody,
            failOnStatusCode: false
        }).then((res) => {
            cy.log(JSON.stringify(res.body))

            // Assertion
            expect(res.status).to.be.eq(400)
            expect(res.body.response_code).to.eq('01')
            expect(res.body.response_message).to.eq('currency is required')
        })
    })


    it('TC_04 Email invalid', () => {
        const invalidemailBody = {
            ...body,
            customer_details: {
                ...body.customer_details,
                email: 'bambanggmail.com' // invalid email (tidak ada '@')
            }
        }

        // Karena external_id berubah, generate signature baru
        const invalidSignatureString = hash_key + invalidemailBody.external_id + invalidemailBody.order_id
        const invalidXReqSignature = CryptoJS.SHA256(invalidSignatureString).toString(CryptoJS.enc.Hex)

        const invalidHeader = {
            ...headers,
            'x-req-signature': invalidXReqSignature
        }

        cy.request({
            method: 'POST',
            url: endpoint,
            headers: invalidHeader,
            body: invalidemailBody,
            failOnStatusCode: false
        }).then((res) => {
            cy.log(JSON.stringify(res.body))

            // Assertion
            expect(res.status).to.be.eq(400)
            expect(res.body.response_code).to.eq('01')
            expect(res.body.response_message).to.eq('email in customer_details is invalid')
        })
    })


    it('TC_05 Create VA invalid - Incorrect data type on amount', () => {
        const invalidAmountBody = {
            ...body,
            payment_details: {
                ...body.payment_details,
                amount: "10000" // value seharusnya integer, yg dikirim string
            }
        }

        // Karena external_id berubah, generate signature baru
        const invalidSignatureString = hash_key + invalidAmountBody.external_id + invalidAmountBody.order_id
        const invalidXReqSignature = CryptoJS.SHA256(invalidSignatureString).toString(CryptoJS.enc.Hex)

        const invalidHeader = {
            ...headers,
            'x-req-signature': invalidXReqSignature
        }

        cy.request({
            method: 'POST',
            url: endpoint,
            headers: invalidHeader,
            body: invalidAmountBody,
            failOnStatusCode: false
        }).then((res) => {
            cy.log(JSON.stringify(res.body))
            expect(res.status).to.be.eq(400)
            expect(res.body.response_code).to.eq('01')
            expect(res.body.response_message).to.contain('amount in payment_details must be integer')
        })
    })

})
