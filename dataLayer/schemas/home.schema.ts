import type {
    FieldMapping,
    ProductSchema,
} from '../types/dataLayer.types';

// ==================================================
// Reusable Home Claim Fields
// ==================================================

const claimFields: FieldMapping = {
    month: 'Month',
    year: 'Year',
    type: 'Type',
    whatHappened: 'WhatHappened',
    value: 'Value',
    wishToInsure: 'WishToInsure',
};

// ==================================================
// Joint Policyholder Fields
// ==================================================

const jointPolicyHolderFields: FieldMapping = {

    identity: {
        title: 'Title',
        firstName: 'FirstName',
        lastName: 'LastName',
        fullName: 'FullName',
        dateOfBirth: 'DateOfBirth',
        dateOfBirthDerivation: 'DateOfBirthDerivation',
    },

    employmentDetails: {
        employmentStatus: 'EmploymentStatus',
        occupation: 'Occupation',
        industry: 'Industry',
        hasSecondaryOccupation: 'HasSecondaryOccupation',
        secondaryOccupation: 'SecondaryOccupation',
        secondaryIndustry: 'SecondaryIndustry',
    },
};

// ==================================================
// Specified Item Fields
// ==================================================

const specifiedItemFields: FieldMapping = {
    kindOfItem: 'KindOfItem',
    description: 'Description',
    itemAmount: 'ItemAmount',
    outsideHome: 'OutsideHome',
};

// ==================================================
// Bicycle Fields
// ==================================================

const bicycleFields: FieldMapping = {
    description: 'Description',
    value: 'Value',
    outsideHome: 'OutsideHome',
};

// ==================================================
// Home Product Schema
// ==================================================

export const homeSchema: ProductSchema = {

    groups: {

        // ==========================================
        // Metadata
        // ==========================================

        meta: {
            description: 'Meta.Description',
            testCaseType: 'Meta.TestCaseType',
            expectedOutcome: 'Meta.ExpectedOutcome',
            expectedMessage: 'Meta.ExpectedMessage',
            channel: 'Meta.Channel',
            executionFlag: 'Meta.ExecutionFlag',
            executionCount: 'Meta.ExecutionCount',
        },

        // ==========================================
        // Account Information
        // ==========================================

        accountInformation: {
            accountEmail: 'AccountInformation.AccountEmail',
            accountId: 'AccountInformation.AccountId',
            password: 'AccountInformation.Password',
            gmailPassword: 'AccountInformation.GmailPassword',
            registrationFirst: 'AccountInformation.RegistrationFirst',
            todaysDate: 'AccountInformation.TodaysDate',
            formattedDate: 'AccountInformation.FormattedDate',
            formattedAccountId: 'AccountInformation.FormattedAccountId',
        },

        // ==========================================
        // Property Details
        // ==========================================

        propertyDetails: {

            address: {
                houseNumber: 'PropertyDetails.Address.HouseNumber',
                postcode: 'PropertyDetails.Address.Postcode',
                addressLine: 'PropertyDetails.Address.AddressLine',
            },

            propertyInformation: {
                propertyType: 'PropertyDetails.PropertyInformation.PropertyType',
                kindOfHouse: 'PropertyDetails.PropertyInformation.KindOfHouse',
                kindOfBungalow: 'PropertyDetails.PropertyInformation.KindOfBungalow',
                kindOfFlat: 'PropertyDetails.PropertyInformation.KindOfFlat',
                kindOfTownHouse: 'PropertyDetails.PropertyInformation.KindOfTownHouse',
                numberOfBedrooms: 'PropertyDetails.PropertyInformation.NumberOfBedrooms',
                numberOfBathrooms: 'PropertyDetails.PropertyInformation.NumberOfBathrooms',
            },

            construction: {
                wallsBuiltFrom: 'PropertyDetails.Construction.WallsBuiltFrom',
                roofMadeFrom: 'PropertyDetails.Construction.RoofMadeFrom',
                roofFlat: 'PropertyDetails.Construction.RoofFlat',
                builtDate: 'PropertyDetails.Construction.BuiltDate',
                listedBuilding: 'PropertyDetails.Construction.ListedBuilding',
            },

            conditionAndRisk: {
                isPropertyInGoodCondition: 'PropertyDetails.ConditionAndRisk.IsPropertyInGoodCondition',
                subsidenceOrLandslip: 'PropertyDetails.ConditionAndRisk.SubsidenceOrLandslip',
                floodRisk: 'PropertyDetails.ConditionAndRisk.FloodRisk',
            },

            facilities: {
                smartHomeSystems: 'PropertyDetails.Facilities.SmartHomeSystems',
                centralHeating: 'PropertyDetails.Facilities.CentralHeating',
            },

            usage: {
                isPropertyYourMainHome: 'PropertyDetails.Usage.IsPropertyYourMainHome',
                isUsedForBusinessPurpose: 'PropertyDetails.Usage.IsUsedForBusinessPurpose',
                childminding: 'PropertyDetails.Usage.Childminding',
                whoLivesAtProperty: 'PropertyDetails.Usage.WhoLivesAtProperty',
                adultCount: 'PropertyDetails.Usage.AdultCount',
                childrenCount: 'PropertyDetails.Usage.ChildrenCount',
                empty60Days: 'PropertyDetails.Usage.Empty60Days',
                whenOccupied: 'PropertyDetails.Usage.WhenOccupied',
                rentOrOwn: 'PropertyDetails.Usage.RentOrOwn',
                yearsLived: 'PropertyDetails.Usage.YearsLived',
            },
        },

        // ==========================================
        // Policyholder
        // ==========================================

        policyHolder: {

            identity: {
                title: 'PolicyHolder.Identity.Title',
                firstName: 'PolicyHolder.Identity.FirstName',
                lastName: 'PolicyHolder.Identity.LastName',
                fullName: 'PolicyHolder.Identity.FullName',
                dateOfBirth: 'PolicyHolder.Identity.DateOfBirth',
                dateOfBirthDerivation: 'PolicyHolder.Identity.DateOfBirthDerivation',
            },

            personalDetails: {
                maritalStatus: 'PolicyHolder.PersonalDetails.MaritalStatus',
            },

            employmentDetails: {
                employmentStatus: 'PolicyHolder.EmploymentDetails.EmploymentStatus',
                occupation: 'PolicyHolder.EmploymentDetails.Occupation',
                industry: 'PolicyHolder.EmploymentDetails.Industry',
                hasSecondaryOccupation: 'PolicyHolder.EmploymentDetails.HasSecondaryOccupation',
                secondaryOccupation: 'PolicyHolder.EmploymentDetails.SecondaryOccupation',
                secondaryIndustry: 'PolicyHolder.EmploymentDetails.SecondaryIndustry',
            },

            contactDetails: {
                emailAddress: 'PolicyHolder.ContactDetails.EmailAddress',
                phone: 'PolicyHolder.ContactDetails.Phone',
            },

            claimsControl: {
                enabled: 'PolicyHolder.ClaimsFlag',
                count: 'PolicyHolder.TotalClaims',
            },

            convictionsControl: {
                enabled: 'PolicyHolder.CriminalConvictionsFlag',
            },
        },

        // ==========================================
        // Joint Policyholder Control
        // ==========================================

        jointPolicyHoldersControl: {
            enabled: 'JointPolicyHolders.JointPolicyHolderFlag',
            count: 'JointPolicyHolders.TotalJointPolicyHolders',
        },

        // ==========================================
        // Cover Details
        // ==========================================

        coverDetails: {
            coverStartDay: 'CoverDetails.CoverStartDay',
            coverStartFullDate: 'CoverDetails.CoverStartFullDate',
            iqlDays: 'CoverDetails.IQLDays',
            coverType: 'CoverDetails.CoverType',
            allianzOption: 'CoverDetails.AllianzOption',
            excessAmount: 'CoverDetails.ExcessAmount',
            proceedToBuy: 'CoverDetails.ProceedToBuy',
        },

        // ==========================================
        // Extra Covers
        // ==========================================

        extraCovers: {

            specifiedItemsCount: 'ExtraCovers.TotalSpecifiedItems',

            personalBelongingValue: 'ExtraCovers.PersonalBelongingValue',

            bicyclesCount: 'ExtraCovers.TotalBicycles',

            buildingsAccidentalDamage: 'ExtraCovers.BuildingsAccidentalDamage',
            contentsAccidentalDamage: 'ExtraCovers.ContentsAccidentalDamage',
            homeLegalExpenses: 'ExtraCovers.HomeLegalExpenses',
            homeEmergency: 'ExtraCovers.HomeEmergency',
        },

        // ==========================================
        // Direct Debit Details
        // ==========================================

        directDebitDetails: {
            bankCheckService: 'DirectDebitDetails.BankCheckService',
            accountHolderName: 'DirectDebitDetails.AccountHolderName',
            accountNumber: 'DirectDebitDetails.AccountNumber',
            sortCode: 'DirectDebitDetails.SortCode',
            paymentDay: 'DirectDebitDetails.PaymentDay',
        },

        // ==========================================
        // Payment Details
        // ==========================================

        paymentDetails: {
            paymentGatewayService: 'PaymentDetails.PaymentGatewayService',
            paymentMode: 'PaymentDetails.PaymentMode',
            paymentDate: 'PaymentDetails.PaymentDate',
            cardName: 'PaymentDetails.CardName',
            cardNumber: 'PaymentDetails.CardNumber',
            expiryMonth: 'PaymentDetails.ExpiryMonth',
            expiryYear: 'PaymentDetails.ExpiryYear',
            securityCode: 'PaymentDetails.SecurityCode',
        },
    },

    // ==============================================
    // Repeatable Groups
    // ==============================================

    repeatedGroups: {

        // ------------------------------------------
        // Policyholder Claims
        // ------------------------------------------

        policyHolderClaims: {
            section: 'PolicyHolder.Claims',
            countField: 'PolicyHolder.TotalClaims',
            fields: claimFields,
        },

        // ------------------------------------------
        // Joint Policyholders
        // ------------------------------------------

        jointPolicyHolders: {
            section: 'JointPolicyHolder',
            countField: 'JointPolicyHolders.TotalJointPolicyHolders',
            fields: jointPolicyHolderFields,
        },

        // ------------------------------------------
        // Specified Items
        // ------------------------------------------

        specifiedItems: {
            section: 'SpecifiedItem',
            countField: 'ExtraCovers.TotalSpecifiedItems',
            fields: specifiedItemFields,
        },

        // ------------------------------------------
        // Bicycles
        // ------------------------------------------

        bicycles: {
            section: 'Bicycle',
            countField: 'ExtraCovers.TotalBicycles',
            fields: bicycleFields,
        },
    },
};
