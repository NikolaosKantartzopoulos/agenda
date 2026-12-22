package gr.rtlan.schedule.integration.finances

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status

import com.jayway.jsonpath.JsonPath
import gr.rtlan.schedule.integration.IntegrationSpec
import org.springframework.http.MediaType

import java.time.LocalDate
import java.time.ZoneId

class FinancialTransactionIntegrationSpec extends IntegrationSpec {

    def 'creates updates and deletes an ongoing transaction'() {
        given:
        def suffix = UUID.randomUUID().toString().take(8)
        def cookies = loginAsIntegrationTest()

        when:
        def categoryResult = mockMvc.perform(
            post('/api/v1/finances/categories')
                .cookie(cookies)
                .contentType(MediaType.APPLICATION_JSON)
                .content("""{
                    "displayName": "Integration Cat ${suffix}",
                    "transactionType": "EXPENSE",
                    "hexColor": "#ff5722"
                }""")
        ).andReturn()

        then:
        categoryResult.response.status == 201
        def categoryId = readJson(categoryResult, '$.id')

        when:
        def subcategoryResult = mockMvc.perform(
            post("/api/v1/finances/categories/${categoryId}/subcategories")
                .cookie(cookies)
                .contentType(MediaType.APPLICATION_JSON)
                .content("""{
                    "displayName": "Integration Sub ${suffix}",
                    "hexColor": "#2196f3"
                }""")
        ).andReturn()

        then:
        subcategoryResult.response.status == 201
        def subcategoryId = readJson(subcategoryResult, '$.id')

        when:
        def budgetEntryResult = mockMvc.perform(
            post('/api/v1/finances/budget-entries')
                .cookie(cookies)
                .contentType(MediaType.APPLICATION_JSON)
                .content("""{
                    "subcategoryId": "${subcategoryId}",
                    "expectedAnnualAmount": 1200.00,
                    "frequency": "ONGOING",
                    "notes": "integration budget entry"
                }""")
        ).andReturn()

        then:
        budgetEntryResult.response.status == 201
        def budgetEntryId = readJson(budgetEntryResult, '$.id')

        when:
        def createTxResult = mockMvc.perform(
            post('/api/v1/finances/transactions/ongoing')
                .cookie(cookies)
                .contentType(MediaType.APPLICATION_JSON)
                .content("""{
                    "prototypeBudgetEntryId": "${budgetEntryId}",
                    "amount": 25.50,
                    "transactionDate": "2026-06-01",
                    "note": "integration create"
                }""")
        ).andReturn()

        then:
        createTxResult.response.status == 201
        def transactionId = readJson(createTxResult, '$.id')
        readJson(createTxResult, '$.amount') == '25.5'
        readJson(createTxResult, '$.note') == 'integration create'
        readJson(createTxResult, '$.budgetEntryId') == budgetEntryId

        when:
        def updateTxResult = mockMvc.perform(
            put("/api/v1/finances/transactions/ongoing/${transactionId}")
                .cookie(cookies)
                .contentType(MediaType.APPLICATION_JSON)
                .content("""{
                    "amount": 42.75,
                    "note": "integration updated"
                }""")
        ).andReturn()

        then:
        updateTxResult.response.status == 200
        readJson(updateTxResult, '$.id') == transactionId
        readJson(updateTxResult, '$.amount') == '42.75'
        readJson(updateTxResult, '$.note') == 'integration updated'

        when:
        def secondTransaction = mockMvc.perform(
            post('/api/v1/finances/transactions/ongoing')
                .cookie(cookies)
                .contentType(MediaType.APPLICATION_JSON)
                .content("""{
                    "prototypeBudgetEntryId": "${budgetEntryId}",
                    "amount": 15,
                    "transactionDate": "2026-06-02",
                    "note": "integration second"
                }""")
        ).andReturn()

        then:
        secondTransaction.response.status == 201
        def secondId = readJson(secondTransaction, '$.id')

        when:
        def rejectedEdit = mockMvc.perform(
            post('/api/v1/finances/transactions/bulk-edit')
                .cookie(cookies)
                .contentType(MediaType.APPLICATION_JSON)
                .content("""{
                    "ids": ["${transactionId}", "${UUID.randomUUID()}"],
                    "changes": {"amount": 99}
                }""")
        ).andReturn()

        then:
        rejectedEdit.response.status == 404

        when:
        def bulkEdit = mockMvc.perform(
            post('/api/v1/finances/transactions/bulk-edit')
                .cookie(cookies)
                .contentType(MediaType.APPLICATION_JSON)
                .content("""{
                    "ids": ["${transactionId}", "${secondId}"],
                    "changes": {"transactionDate": "2026-06-03", "note": ""}
                }""")
        ).andReturn()

        then:
        bulkEdit.response.status == 204

        and:
        def listResult = mockMvc.perform(
            get('/api/v1/finances/transactions/ongoing')
                .cookie(cookies)
                .param('budgetEntryId', budgetEntryId)
        )
            .andExpect(status().isOk())
            .andReturn()
        def rows = JsonPath.parse(listResult.response.contentAsString).read('$', List)
        rows.collectEntries { [(it.id): it.amount] } == [(transactionId): 42.75, (secondId): 15]
        rows.every { it.budgetEntryId == budgetEntryId && it.note == null }
        def expectedDate = LocalDate.parse('2026-06-03').atStartOfDay(ZoneId.systemDefault()).toInstant().toString()
        rows.every { it.transactionDate == expectedDate }

        when:
        def deleteSecondResult = mockMvc.perform(
            delete("/api/v1/finances/transactions/${secondId}")
                .cookie(cookies)
        ).andReturn()
        def deleteResult = mockMvc.perform(
            delete("/api/v1/finances/transactions/${transactionId}")
                .cookie(cookies)
        ).andReturn()

        then:
        deleteResult.response.status == 200
        deleteSecondResult.response.status == 200

        and:
        mockMvc.perform(
            get('/api/v1/finances/transactions/ongoing')
                .cookie(cookies)
                .param('budgetEntryId', budgetEntryId)
        )
            .andExpect(status().isOk())
            .andExpect(jsonPath('$').isArray())
            .andExpect(jsonPath('$.length()').value(0))
    }
}
