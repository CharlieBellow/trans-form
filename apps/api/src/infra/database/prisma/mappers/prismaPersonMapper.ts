import {
  Gender as PrismaGender,
  Person as PrismaPerson,
  Sexuality as PrismaSexuality,
  Prisma,
  Pronouns as PrismaPronouns,
} from 'src/generated/prisma';
import { Person } from '../../../../domain/entities/person';
import { Pronouns } from '../../../../domain/enums/pronouns';

type PrismaPersonWithRelations = PrismaPerson & {
  gender?: PrismaGender;
  sexuality?: PrismaSexuality;
};

const DOMAIN_TO_PRISMA_PRONOUNS: Record<Pronouns, PrismaPronouns> = {
  [Pronouns.HE_HIM]: PrismaPronouns.ELE_DELE,
  [Pronouns.SHE_HER]: PrismaPronouns.ELA_DELA,
  [Pronouns.THEY_THEM]: PrismaPronouns.ELU_DELU,
  [Pronouns.OTHER]: PrismaPronouns.OUTROS,
  [Pronouns.NEUTRAL]: PrismaPronouns.NEUTRO,
  [Pronouns.PREFER_NOT_TO_SAY]: PrismaPronouns.PREFIRO_NAO_DIZER,
};

const PRISMA_TO_DOMAIN_PRONOUNS: Record<PrismaPronouns, Pronouns> = {
  [PrismaPronouns.ELE_DELE]: Pronouns.HE_HIM,
  [PrismaPronouns.ELA_DELA]: Pronouns.SHE_HER,
  [PrismaPronouns.ELU_DELU]: Pronouns.THEY_THEM,
  [PrismaPronouns.OUTROS]: Pronouns.OTHER,
  [PrismaPronouns.NEUTRO]: Pronouns.NEUTRAL,
  [PrismaPronouns.PREFIRO_NAO_DIZER]: Pronouns.PREFER_NOT_TO_SAY,
};

export class PrismaPersonMapper {
  static toPrisma(person: Person): Prisma.PersonUncheckedCreateInput {
    return {
      id: person.id,
      civilName: person.civilName,
      socialName: person.socialName ?? null,
      birthDate: person.birthDate,
      cpf: person.cpf,
      rg: person.rg,
      pronouns: person.pronouns.map((p) => DOMAIN_TO_PRISMA_PRONOUNS[p]),
      genderId: person.genderId,
      sexualityId: person.sexualityId,
    };
  }

  static toDomain(raw: PrismaPersonWithRelations): Person {
    return Person.create({
      id: raw.id,
      civilName: String(raw.civilName),
      socialName: raw.socialName,
      birthDate: raw.birthDate,
      cpf: raw.cpf,
      rg: raw.rg,
      pronouns: raw.pronouns.map((p) => PRISMA_TO_DOMAIN_PRONOUNS[p]),
      genderId: raw.genderId,
      sexualityId: raw.sexualityId,
    });
  }
}
