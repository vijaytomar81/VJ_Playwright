import type { FieldMapping, RepeatedGroup } from '../types/dataLayer.types';

const claimFields: FieldMapping = {
    type: 'Type',
    reason: 'Reason',
    description: 'Description',
    date: 'Date',
    atFault: 'AtFault',
    driver: 'Driver',
    injuries: 'Injuries',
    theftType: 'TheftType',
    claimMadeFor: 'ClaimMadeFor',
    damageType: 'DamageType',
    cost: 'Cost',
    againstOwnPolicy: 'AgainstOwnPolicy',
    affectedNCD: 'AffectedNCD',
};

const convictionFields: FieldMapping = {
    type: 'Type',
    code: 'Code',
    codeOtherOption: 'CodeOther',
    location: 'Location',
    date: 'Date',
    points: 'Points',
    fineAmount: 'FineAmount',
    banLengthMonths: 'BanLengthMonths',
    accidentRelated: 'AccidentRelated',
    breathalysed: 'Breathalysed',
    breathalyserReading: 'BreathalyserReading',
    resultedInDisqualification: 'ResultedInDisqualification',
};

export const motorRepeatedGroups: Record<string, RepeatedGroup> = {

        // ==========================================
        // Policy Holder Claims
        // ==========================================

        policyHolderClaims: {
            section: 'PolicyHolder.Claims',
            countField: 'PolicyHolder.TotalClaims',
            fields: claimFields,
        },

        // ==========================================
        // Policy Holder Convictions
        // ==========================================

        policyHolderConvictions: {
            section: 'PolicyHolder.Convictions',
            countField: 'PolicyHolder.TotalConvictions',
            fields: convictionFields,
        },

        // ==========================================
        // Additional Drivers
        // ==========================================

        additionalDrivers: {
            section: 'AdditionalDriver',
            countField: 'AdditionalDrivers.TotalAdditionalDrivers',

            fields: {

                // ==================================
                // Driver Identity
                // ==================================

                identity: {
                    title: 'Title',
                    firstName: 'FirstName',
                    lastName: 'LastName',
                    fullName: 'FullName',
                    gender: 'Gender',
                    dateOfBirth: 'DateOfBirth',
                    dateOfBirthDerivation: 'DateOfBirthDerivation',
                    relationToPolicyHolder: 'RelationshipToPolicyHolder',
                    relationToPolicyHolderOther: 'RelationshipToPolicyHolderOther',
                },

                // ==================================
                // Driver Address
                // ==================================

                address: {
                    houseNumber: 'HouseNumber',
                    postcode: 'Postcode',
                    addressLine: 'AddressLine',
                    livesInUKYears: 'LivesInUKYears',
                    ukResidentSince: 'UKResidentSince',
                    isUKResident: 'IsUKResident',
                },

                // ==================================
                // Driver Personal Details
                // ==================================

                personalDetails: {
                    maritalStatus: 'MaritalStatus',
                    homeOwnership: 'HomeOwnership',
                    childrenUnder16: 'ChildrenUnder16',
                    employmentStatus: 'EmploymentStatus',
                    occupation: 'Occupation',
                    industry: 'Industry',
                    hasSecondaryOccupation: 'HasSecondaryOccupation',
                    otherJob: 'OtherJob',
                    otherJobIndustry: 'OtherJobIndustry',
                    studentType: 'StudentType',
                    bestDescription: 'BestDescription',
                    phone: 'Phone',
                    lvMemberAnswer: 'LVMemberAnswer',
                },

                // ==================================
                // Driver Licence Details
                // ==================================

                licenceDetails: {
                    enterDriverDetailsManually: 'EnterDriverDetailsManually',
                    haveDrivingLicenceHandy: 'HaveDrivingLicenceHandy',
                    licenceNumber: 'LicenceNumber',
                    licencePart1: 'LicencePart1',
                    licencePart2: 'LicencePart2',
                    licencePart3: 'LicencePart3',
                    licencePart4: 'LicencePart4',
                    licenceType: 'LicenceType',
                    licenceIssuedLocation: 'LicenceIssuedLocation',
                    licenceManualOrAutomatic: 'LicenceManualOrAutomatic',
                    licenceHeldYears: 'LicenceHeldYears',
                    licenceExperience: 'LicenceExperience',
                    yearsSinceTestPassed: 'YearsSinceTestPassed',
                    licenceRestrictionDuration: 'LicenceRestrictionDuration',
                    licenceDate: 'LicenceDate',
                },

                // ==================================
                // Driver Driving History
                // ==================================

                drivingHistory: {
                    additionalDrivingQualifications: 'AdditionalDrivingQualifications',
                    qualificationType: 'QualificationType',
                    qualificationDate: 'QualificationDate',
                    iamCertificate: 'IAMCertificate',
                    passPlusCertificate: 'PassPlusCertificate',
                    medicalConditionFlag: 'MedicalConditionFlag',
                    medicalConditionDetails: 'MedicalConditionDetails',
                    dvlaAwareOfMedicalCondition: 'DVLAAwareOfMedicalCondition',
                    heldCarInsuranceInLast2Years: 'HeldCarInsuranceInLast2Years',
                    drivenCarNotInsured: 'DrivenCarNotInsured',
                    insuranceDeclinedCancelled: 'InsuranceDeclinedCancelled',
                    unspentNonDrivingConvictions: 'UnspentNonDrivingConvictions',
                    useAnotherVehicle: 'UseAnotherVehicle',
                    otherVehicleUsage: 'OtherVehicleUsage',
                    namedDriverExperience: 'NamedDriverExperience',
                    namedDriverExperienceYears: 'NamedDriverExperienceYears',
                    ownsAnotherVehicle: 'OwnsAnotherVehicle',
                },

                // ==================================
                // Driver NCD Details
                // ==================================

                ncdDetails: {
                    ncdYears: 'NCDYears',
                    howWasNCDEarned: 'HowWasNCDEarned',
                    protectNCD: 'ProtectNCD',
                    ncdProtected: 'NCDProtected',
                },

                // ==================================
                // Driver Claims Control
                // ==================================

                claimsControl: {
                    enabled: 'ClaimsFlag',
                    count: 'TotalClaims',
                },

                // ==================================
                // Driver Convictions Control
                // ==================================

                convictionsControl: {
                    enabled: 'ConvictionsFlag',
                    count: 'TotalConvictions',
                    nonMotoringFlag: 'NonMotoringConvictionsFlag',
                },
            },

            // ======================================
            // Independent Claims and Convictions
            // for Each Additional Driver
            // ======================================

            repeatedGroups: {

                claims: {
                    section: 'Claims',
                    countField: 'TotalClaims',
                    fields: claimFields,
                },

                convictions: {
                    section: 'Convictions',
                    countField: 'TotalConvictions',
                    fields: convictionFields,
                },
            },
        },
    };
