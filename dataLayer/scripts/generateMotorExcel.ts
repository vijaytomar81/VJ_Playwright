import { motorSchema } from '../schemas/motor.schema';
import { generateExcelTemplate } from '../utils/excelTemplate';

generateExcelTemplate(motorSchema, {
    outputPath: './dataLayer/templates/Motor_Template.xlsx',
    testCaseIds: ['MOT001', 'MOT002', 'MOT003'],

    repeatCounts: {
        policyHolderClaims: 3,
        policyHolderConvictions: 3,
        additionalDrivers: 5,
        'additionalDrivers.claims': 3,
        'additionalDrivers.convictions': 3,
    },
}).catch(error => {
    console.error(error.message);
    process.exitCode = 1;
});
