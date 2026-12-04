import { homeSchema } from '../schemas/home.schema';
import { generateExcelTemplate } from '../utils/excelTemplate';

generateExcelTemplate(homeSchema, {
    outputPath: './dataLayer/templates/Home_Template.xlsx',
    testCaseIds: ['HOM001', 'HOM002', 'HOM003'],

    repeatCounts: {
        policyHolderClaims: 3,
        jointPolicyHolders: 1,
        specifiedItems: 6,
        bicycles: 6,
    },
}).catch(error => {
    console.error(error.message);
    process.exitCode = 1;
});
